import {
  CanvasTexture,
  DoubleSide,
  Fog,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import { ringOffset } from '../../lib/certificates.js';
import { hangerPieces, MAX_WIDTH } from './certGeometry.js';
import { createLights, createReflections } from './certLight.js';
import { isStill, softLimit, spring, timeSteps } from './certMotion.js';
import { drawStrap } from './certTextures.js';
import { HangingCertificate } from './HangingCertificate.js';

const BACKGROUND = '#050505';
const FOV = 32;
const VIEW_SLOPE = 2 * Math.tan((FOV * Math.PI) / 360);
const CENTER_Y = 0.96;
const VIEW_HEIGHT = 4.5;
/** Distances to the centre, in certificates: drawn, with its document loaded, and far enough to free its memory. */
const DRAWN = 2.4;
const DRESSED = 1.6;
const FREED = 4;
const TURN_PER_PIXEL = 0.0105;
const TAP_PIXELS = 7;
/** How much of the hand's movement the ring follows, and its limits. */
const REACH = { share: 0.55, x: 0.95, y: 0.6 };

/**
 * The 3D row of certificates (spec 18). It draws only while something moves and the row is on screen.
 * `show(index, back)` says what must be in front; `onSelect` and `onTurn` tell what the visitor did on the canvas.
 */
export class CertificateScene {
  #canvas;
  #renderer;
  #scene = new Scene();
  #camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  #raycaster = new Raycaster();
  #shared;
  #reducedMotion;
  #onSelect;
  #onTurn;

  #current = 0;
  #focus = 0;
  #focusSpeed = 0;
  #grab = null;
  #lean = { x: 0, y: 0 };
  #leanTarget = { x: 0, y: 0 };

  #onScreen = true;
  #disposed = false;
  #frame = 0;
  #lastTime = 0;
  #observers;
  #listeners;

  constructor(canvas, { certificates, reducedMotion = false, onSelect, onTurn }) {
    this.#canvas = canvas;
    this.#reducedMotion = reducedMotion;
    this.#onSelect = onSelect;
    this.#onTurn = onTurn;
    this.#renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.#renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.#scene.fog = new Fog(BACKGROUND, 9, 17);
    this.#scene.add(...createLights());
    this.#shared = this.#createShared();
    this.items = certificates.map((certificate, index) => new HangingCertificate(certificate, index, this.#shared));
    this.#scene.add(...this.items.map((item) => item.hanger));
    this.#listen();
    this.#resize();
  }

  /** Brings a certificate to the centre, showing its front or its back. The others stay on their front. */
  show(index, back) {
    this.#current = index;
    this.items.forEach((item, i) => item.turnTo(i === index && back, { animated: !this.#reducedMotion }));
    if (this.#reducedMotion) [this.#focus, this.#focusSpeed] = [index, 0];
    this.#wake();
  }

  dispose() {
    this.#disposed = true;
    cancelAnimationFrame(this.#frame);
    this.#observers.forEach((observer) => observer.disconnect());
    for (const [type, listener] of Object.entries(this.#listeners)) this.#canvas.removeEventListener(type, listener);
    this.items.forEach((item) => item.dispose());
    const { pieces, cloth, metal, reflections } = this.#shared;
    const geometries = [...pieces.ring, ...pieces.sheet].map((piece) => piece.geometry);
    for (const resource of [...geometries, cloth.map, cloth, metal, reflections, this.#renderer]) resource.dispose();
  }

  /** What every certificate uses: only one copy of each in the graphics card. */
  #createShared() {
    const reflections = createReflections(this.#renderer);
    const anisotropy = this.#renderer.capabilities.getMaxAnisotropy();
    const weave = new CanvasTexture(drawStrap());
    weave.colorSpace = SRGBColorSpace;
    weave.anisotropy = anisotropy;
    weave.wrapT = RepeatWrapping;
    weave.repeat.y = 1.7;
    return {
      reflections,
      anisotropy,
      pieces: hangerPieces(),
      cloth: new MeshStandardMaterial({ map: weave, roughness: 0.9, side: DoubleSide }),
      metal: new MeshStandardMaterial({ color: '#b4b4b4', roughness: 0.28, metalness: 0.75, envMap: reflections, envMapIntensity: 0.55 }),
      onPaint: () => this.#wake(),
    };
  }

  #listen() {
    this.#listeners = {
      pointerdown: (event) => this.#hold(event),
      pointermove: (event) => this.#move(event),
      pointerup: (event) => this.#letGo(event),
      pointercancel: (event) => this.#letGo(event),
      pointerleave: () => this.#leanTo(0, 0),
    };
    for (const [type, listener] of Object.entries(this.#listeners)) this.#canvas.addEventListener(type, listener);
    this.#observers = [
      new ResizeObserver(() => this.#resize()),
      new IntersectionObserver(([entry]) => {
        this.#onScreen = entry.isIntersecting;
        this.#wake();
      }),
    ];
    this.#observers.forEach((observer) => observer.observe(this.#canvas));
  }

  #resize() {
    const [width, height] = [this.#canvas.clientWidth || 1, this.#canvas.clientHeight || 1];
    this.#renderer.setSize(width, height, false);
    this.#camera.aspect = width / height;
    const distance = Math.max((MAX_WIDTH * 1.13) / (VIEW_SLOPE * this.#camera.aspect), VIEW_HEIGHT / VIEW_SLOPE);
    this.#camera.position.set(0, CENTER_Y, distance);
    this.#camera.lookAt(0, CENTER_Y, 0);
    this.#camera.updateProjectionMatrix();
    this.#scene.fog.near = distance + 0.6;
    this.#scene.fog.far = distance + 7;
    this.#wake();
  }

  /** Starts drawing, if it was not already. The canvas says whether something moves (the E2E tests wait for it). */
  #wake() {
    if (this.#frame || !this.#onScreen || this.#disposed) return;
    this.#lastTime = 0;
    this.#requestFrame(true);
  }

  #requestFrame(moving) {
    this.#frame = moving ? requestAnimationFrame((time) => this.#draw(time)) : 0;
    this.#canvas.dataset.moving = String(moving);
  }

  #draw(time) {
    for (const dt of timeSteps(this.#lastTime ? time - this.#lastTime : 16)) this.#step(dt);
    this.#lastTime = time;
    const rowStill = isStill(this.#focus, this.#focusSpeed, this.#target);
    if (rowStill) [this.#focus, this.#focusSpeed] = [this.#current, 0];
    this.items.forEach((item, index) => this.#place(item, index));
    this.#renderer.render(this.#scene, this.#camera);
    const leaning = Math.abs(this.#leanTarget.x - this.#lean.x) + Math.abs(this.#leanTarget.y - this.#lean.y) > 0.002;
    const swinging = this.items.some((item) => item.hanger.visible && !item.still);
    this.#requestFrame(swinging || leaning || !rowStill || this.#grab !== null);
  }

  /** Moves everything forward by `dt` seconds. Only numbers: the drawing comes after all the steps of the frame. */
  #step(dt) {
    [this.#focus, this.#focusSpeed] = spring(this.#focus, this.#focusSpeed, this.#target, 46, 12.5, dt);
    const share = Math.min(1, dt * 7);
    this.#lean.x += (this.#leanTarget.x - this.#lean.x) * share;
    this.#lean.y += (this.#leanTarget.y - this.#lean.y) * share;
    const pull = this.#reducedMotion ? 0 : -this.#focusSpeed * 0.1;
    this.items.forEach((item, index) => {
      const held = this.#grab?.index === index && index === this.#current;
      if (item.hanger.visible) item.step(dt, { pull, hand: held ? this.#grab.reach : null });
    });
  }

  #place(item, index) {
    const offset = ringOffset(index, this.#focus, this.items.length);
    const distance = Math.abs(offset);
    item.hanger.visible = distance < DRAWN;
    if (distance < DRESSED) item.dress();
    if (distance > FREED) item.undress();
    if (item.hanger.visible) item.place(offset, this.#lean);
  }

  /** Where the row is going, by the shortest way around. */
  get #target() {
    return this.#focus + ringOffset(this.#current, this.#focus, this.items.length);
  }

  #leanTo(x, y) {
    this.#leanTarget = { x, y };
    this.#wake();
  }

  /** Position on the canvas, from -1 to 1. */
  #pointer({ clientX, clientY }) {
    const box = this.#canvas.getBoundingClientRect();
    return new Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2);
  }

  #indexUnder(event) {
    this.#raycaster.setFromCamera(this.#pointer(event), this.#camera);
    const sheets = this.items.filter((item) => item.hanger.visible).flatMap((item) => [item.front, item.back]);
    return this.#raycaster.intersectObjects(sheets)[0]?.object.userData.index;
  }

  #hold(event) {
    const index = this.#indexUnder(event);
    if (index === undefined) return;
    const { pointerId: id, clientX: x, clientY: y, timeStamp: time } = event;
    this.#grab = { id, index, startX: x, startY: y, x, time, reach: { x: 0, y: 0 } };
    this.#canvas.setPointerCapture(id);
    this.#wake();
  }

  #move(event) {
    if (event.pointerType === 'mouse' && !this.#reducedMotion) {
      const { x, y } = this.#pointer(event);
      this.#leanTo(x, -y);
    }
    const grab = this.#grab;
    if (event.pointerId !== grab?.id || grab.index !== this.#current) return;
    this.items[this.#current].drag((event.clientX - grab.x) * TURN_PER_PIXEL, event.timeStamp - grab.time);
    const unitsPerPixel = (VIEW_SLOPE * this.#camera.position.z * REACH.share) / this.#canvas.clientHeight;
    grab.reach = {
      x: softLimit((event.clientX - grab.startX) * unitsPerPixel, REACH.x),
      y: softLimit((grab.startY - event.clientY) * unitsPerPixel, REACH.y),
    };
    grab.x = event.clientX;
    grab.time = event.timeStamp;
  }

  #letGo(event) {
    if (event.pointerId !== this.#grab?.id) return;
    const { index, startX, startY, time } = this.#grab;
    const item = this.items[this.#current];
    const tapped = event.type === 'pointerup' && Math.hypot(event.clientX - startX, event.clientY - startY) < TAP_PIXELS;
    this.#grab = null;
    item.still = false;
    this.#wake();
    if (tapped && index === this.#current) this.#onTurn(!item.showsBack);
    else if (tapped) this.#onSelect(index);
    else if (index === this.#current) this.#throw(item, event.timeStamp - time);
  }

  #throw(item, idle) {
    const before = item.showsBack;
    item.release(idle);
    if (this.#reducedMotion) item.settle();
    if (item.showsBack !== before) this.#onTurn(!before);
  }
}
