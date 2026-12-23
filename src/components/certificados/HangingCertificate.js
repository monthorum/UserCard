import { BackSide, CanvasTexture, FrontSide, Group, Mesh, RepeatWrapping, SRGBColorSpace } from 'three';
import { bendSheet, JOINT_Y, sheetGeometry } from './certGeometry.js';
import { sheetMaterial } from './certLight.js';
import { clamp, isBack, releaseYaw, restingYaw, spring } from './certMotion.js';
import { drawBack, drawFront, loadImage } from './certTextures.js';
import { REST_CLIMB, STRAP_LENGTH, StrapRibbon } from './StrapRibbon.js';

const UNDRESSED = '#555555';
const FULL_TURN = 2 * Math.PI;
const SPACING = 3.35;
const MAX_SPIN = 14;
/** Below this much movement, all added up, the certificate is at rest. */
const AT_REST = 0.012;
/** A hand that stays still this long, in milliseconds, has no impulse left to give. */
const PAUSE = 100;

/** One certificate on its strap: the ribbon, the ring and the sheet, with the motion of the three. */
export class HangingCertificate {
  hanger = new Group();
  ring = new Group();
  sheet = new Group();

  /** Turn of the sheet, how fast it spins and the angle where it will stop. */
  yaw = 0;
  spin = 0;
  rest = 0;
  /** The ring follows the sheet. Each full turn is lost in the swivel, so the strap never winds up. */
  ringYaw = 0;
  ringSpin = 0;
  turns = 0;
  /** How far the ring is from its place. */
  x = 0;
  y = 0;
  speedX = 0;
  speedY = 0;
  swing = 0;
  swingSpeed = 0;
  climb = REST_CLIMB;

  still = true;
  dressed = false;
  /** The load in progress. One that is no longer this one arrives late and is not painted. */
  #loading = null;

  constructor(certificate, index, { pieces, cloth, metal, reflections, anisotropy, onPaint }) {
    this.certificate = certificate;
    this.anisotropy = anisotropy;
    this.onPaint = onPaint;
    this.strap = new StrapRibbon(cloth);
    this.geometry = sheetGeometry(certificate);
    this.front = new Mesh(this.geometry, sheetMaterial(FrontSide, reflections));
    this.back = new Mesh(this.geometry, sheetMaterial(BackSide, reflections));
    this.front.userData.index = index;
    this.back.userData.index = index;
    for (const { geometry, cloth: isCloth } of pieces.ring) this.ring.add(new Mesh(geometry, isCloth ? cloth : metal));
    for (const { geometry } of pieces.sheet) this.sheet.add(new Mesh(geometry, metal));
    this.sheet.add(this.front, this.back);
    // First the turn and then the swing, both around the joint: the order that keeps the pieces together (issue 109).
    this.ring.rotation.order = 'ZYX';
    this.sheet.rotation.order = 'ZYX';
    this.hanger.add(this.strap.mesh, this.ring, this.sheet);
  }

  get showsBack() {
    return isBack(this.rest);
  }

  /** Asks for a side. If it has to turn, the strap gets a little pull, like a hand would give. */
  turnTo(back, { animated }) {
    const rest = restingYaw(this.yaw, this.spin, back);
    if (animated && rest !== this.rest) {
      this.speedX += 1.5 * Math.sign(rest - this.yaw);
      this.speedY += 1.1;
    }
    this.rest = rest;
    this.still = false;
    if (!animated) this.settle();
  }

  /** The hand turns the sheet by `angle` in `milliseconds`. */
  drag(angle, milliseconds) {
    this.yaw += angle;
    this.spin = 0.6 * this.spin + (0.4 * angle * 1000) / Math.max(1, milliseconds);
  }

  /** The hand lets go, `idle` milliseconds after its last movement: the speed decides on which side it stops. */
  release(idle = 0) {
    this.spin = idle > PAUSE ? 0 : clamp(this.spin, MAX_SPIN);
    this.rest = releaseYaw(this.yaw, this.spin, this.rest);
    this.still = false;
  }

  /** Everything in its final place, without animation. */
  settle() {
    this.yaw = this.rest;
    this.turns = Math.round(this.yaw / FULL_TURN);
    this.ringYaw = this.#ringTarget;
    this.climb = REST_CLIMB;
    this.spin = this.ringSpin = this.x = this.y = this.speedX = this.speedY = this.swing = this.swingSpeed = 0;
    this.still = true;
  }

  /** Moves everything forward by `dt` seconds. `pull`: sideways pull of the row; `hand`: where the hand holds the ring, or null. */
  step(dt, { pull, hand }) {
    if (!hand) [this.yaw, this.spin] = spring(this.yaw, this.spin, this.rest, 30, 5.6, dt);
    if (Math.abs(this.yaw - FULL_TURN * this.turns) > Math.PI * 1.3) this.turns = Math.round(this.yaw / FULL_TURN);
    [this.ringYaw, this.ringSpin] = spring(this.ringYaw, this.ringSpin, this.#ringTarget, 150, 17, dt);

    const [stiffness, damping] = hand ? [210, 24] : [44, 4.6];
    [this.x, this.speedX] = spring(this.x, this.speedX, hand ? hand.x : pull, stiffness, damping, dt);
    [this.y, this.speedY] = spring(this.y, this.speedY, hand ? hand.y : 0, stiffness, damping, dt);
    [this.swing, this.swingSpeed] = spring(this.swing, this.swingSpeed, this.#tilt * 0.6 - this.speedX * 0.09, 62, 4.4, dt);

    // While it spins the twist is next to the ring; then it climbs out of sight.
    const climb = REST_CLIMB * (1 - Math.min(1, Math.abs(this.spin) / 3));
    this.climb += (climb - this.climb) * Math.min(1, dt * (climb < this.climb ? 14 : 3.2));

    if (hand || pull || this.#movement > AT_REST) this.still = false;
    else this.settle();
  }

  /** Puts the pieces where the numbers say. `offset`: distance to the centre of the row; `lean`: tilt towards the mouse. */
  place(offset, lean) {
    const distance = Math.abs(offset);
    const centred = Math.max(0, 1 - distance);
    const view = lean.x * 0.2 * centred - offset * 0.34 * Math.min(1, distance);
    this.hanger.position.set(offset * SPACING, 0, -distance * 2.1);
    this.ring.position.set(this.x, JOINT_Y + this.y, 0);
    this.sheet.position.copy(this.ring.position);
    this.ring.rotation.set(0, this.ringYaw + view / 2, this.#tilt);
    this.sheet.rotation.set(lean.y * 0.07 * centred, this.yaw + view, this.swing);
    this.strap.update({ x: this.x, y: this.y, speedX: this.speedX, tilt: this.#tilt, twist: this.ringYaw, climb: this.climb });
    bendSheet(this.geometry, 0.022 + Math.min(0.07, Math.abs(this.spin) * 0.008));
  }

  /** Paints both sides. The front waits for the image of the document. */
  async dress() {
    if (this.dressed) return;
    this.dressed = true;
    this.#paint(this.back, drawBack(this.certificate), true);
    const loading = loadImage(this.certificate.image);
    this.#loading = loading;
    const image = await loading;
    // It may have been freed (or the section closed) while the image was loading, and even asked for again.
    if (image && this.#loading === loading) this.#paint(this.front, drawFront(image, this.certificate), false);
  }

  /** Frees the memory of the document. */
  undress() {
    if (!this.dressed) return;
    this.dressed = false;
    this.#loading = null;
    for (const { material } of [this.front, this.back]) {
      material.map?.dispose();
      material.map = null;
      material.color.set(UNDRESSED);
      material.needsUpdate = true;
    }
  }

  dispose() {
    this.undress();
    this.strap.dispose();
    this.geometry.dispose();
    this.front.material.dispose();
    this.back.material.dispose();
  }

  get #ringTarget() {
    return this.yaw - FULL_TURN * this.turns;
  }

  /** Lean of the ring: it points to where its strap comes from. */
  get #tilt() {
    return Math.atan2(this.x, STRAP_LENGTH) + this.speedX * 0.02;
  }

  get #movement() {
    const parts = [
      this.rest - this.yaw,
      this.spin,
      this.#ringTarget - this.ringYaw,
      this.ringSpin,
      this.x,
      this.speedX,
      this.y,
      this.speedY,
      this.swing,
      this.swingSpeed,
      (REST_CLIMB - this.climb) / 10,
    ];
    return parts.reduce((sum, part) => sum + Math.abs(part), 0);
  }

  #paint(mesh, source, mirrored) {
    const texture = new CanvasTexture(source);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = this.anisotropy;
    if (mirrored) {
      texture.wrapS = RepeatWrapping;
      texture.repeat.x = -1;
    }
    mesh.material.map = texture;
    mesh.material.color.set('#ffffff');
    mesh.material.needsUpdate = true;
    this.onPaint();
  }
}
