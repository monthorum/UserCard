import {
  BackSide,
  CanvasTexture,
  DoubleSide,
  Fog,
  FrontSide,
  Group,
  Mesh,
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
import { bendSheet, hangerPieces, MAX_WIDTH, PIVOT_Y, sheetGeometry } from './certGeometry.js';
import { createLights, createReflections, sheetMaterial } from './certLight.js';
import { clamp, isBack, isStill, releaseYaw, restingYaw, spring, timeSteps } from './certMotion.js';
import { drawBack, drawFront, drawStrap, loadImage } from './certTextures.js';

const BACKGROUND = '#050505';
const UNDRESSED = '#555555';
const FOV = 32;
const CENTER_Y = 0.78;
const VIEW_HEIGHT = 4.15;
const SPACING = 3.35;
/** Distances to the centre, in certificates: drawn, with its document loaded, and far enough to free its memory. */
const DRAWN = 2.4;
const DRESSED = 1.6;
const FREED = 4;
const TURN_PER_PIXEL = 0.0105;
const MAX_SPIN = 14;
const TAP_PIXELS = 7;

/**
 * The 3D row of certificates (spec 18). It draws only while something moves and the row is on screen.
 * `show(index, back)` says what must be in front; `onSelect` and `onTurn` tell what the visitor did on the canvas.
 */
export function createCertScene(canvas, { certificates, reducedMotion = false, onSelect, onTurn }) {
  const count = certificates.length;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  scene.fog = new Fog(BACKGROUND, 9, 17);
  scene.add(...createLights());
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const reflections = createReflections(renderer);

  const newTexture = (source) => {
    const texture = new CanvasTexture(source);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  };
  const weave = newTexture(drawStrap());
  weave.wrapT = RepeatWrapping;
  weave.repeat.y = 2.7;
  const cloth = new MeshStandardMaterial({ map: weave, roughness: 0.9, side: DoubleSide });
  const metal = new MeshStandardMaterial({
    color: '#b4b4b4',
    roughness: 0.28,
    metalness: 0.75,
    envMap: reflections,
    envMapIntensity: 0.55,
  });
  const pieces = hangerPieces();

  const items = certificates.map((certificate, index) => {
    const hanger = new Group();
    const sheet = new Group();
    hanger.add(sheet);
    scene.add(hanger);
    for (const piece of pieces) {
      const mesh = new Mesh(piece.geometry, piece.cloth ? cloth : metal);
      mesh.position.y = piece.y;
      (piece.turns ? sheet : hanger).add(mesh);
    }
    const geometry = sheetGeometry(certificate);
    const front = new Mesh(geometry, sheetMaterial(FrontSide, reflections));
    const back = new Mesh(geometry, sheetMaterial(BackSide, reflections));
    front.userData.index = index;
    back.userData.index = index;
    sheet.add(front, back);
    return { certificate, hanger, sheet, geometry, front, back, yaw: 0, spin: 0, rest: 0, swing: 0, swingSpeed: 0, dressed: false };
  });

  let current = 0;
  let focus = 0;
  let focusSpeed = 0;
  let grab = null;
  let onScreen = true;
  let frame = 0;
  let lastTime = 0;
  let disposed = false;
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };

  const wake = () => {
    if (frame || !onScreen || disposed) return;
    lastTime = 0;
    canvas.dataset.moving = 'true';
    frame = requestAnimationFrame(draw);
  };

  function paint(mesh, source, mirrored) {
    const texture = newTexture(source);
    if (mirrored) {
      texture.wrapS = RepeatWrapping;
      texture.repeat.x = -1;
    }
    mesh.material.map = texture;
    mesh.material.color.set('#ffffff');
    mesh.material.needsUpdate = true;
    wake();
  }
  async function dress(item) {
    if (item.dressed) return;
    item.dressed = true;
    paint(item.back, drawBack(item.certificate), true);
    const image = await loadImage(item.certificate.image);
    // It may have been freed (or the section closed) while the image was loading.
    if (image && item.dressed) paint(item.front, drawFront(image, item.certificate), false);
  }
  function undress(item) {
    if (!item.dressed) return;
    item.dressed = false;
    for (const { material } of [item.front, item.back]) {
      material.map?.dispose();
      material.map = null;
      material.color.set(UNDRESSED);
      material.needsUpdate = true;
    }
  }

  const swingPull = (item) => (reducedMotion ? 0 : item.spin * 0.012 - focusSpeed * 0.055);

  /** Moves everything forward by `dt` seconds. Only numbers: the drawing comes after all the steps of the frame. */
  function advance(dt) {
    const target = focus + ringOffset(current, focus, count);
    [focus, focusSpeed] = spring(focus, focusSpeed, target, 46, 12.5, dt);
    const step = Math.min(1, dt * 7);
    lean.x += (lean.toX - lean.x) * step;
    lean.y += (lean.toY - lean.y) * step;
    items.forEach((item, index) => {
      if (!(grab?.index === index && index === current)) [item.yaw, item.spin] = spring(item.yaw, item.spin, item.rest, 38, 7.2, dt);
      // The sheet swings when the row moves and when it spins.
      [item.swing, item.swingSpeed] = spring(item.swing, item.swingSpeed, swingPull(item), 70, 5, dt);
    });
  }

  /** Puts a certificate where the numbers say. Returns whether it is still moving. */
  function place(item, index) {
    const offset = ringOffset(index, focus, count);
    const distance = Math.abs(offset);
    item.hanger.visible = distance < DRAWN;
    if (!item.hanger.visible) {
      if (distance > FREED) undress(item);
      return false;
    }
    if (distance < DRESSED) dress(item);
    item.hanger.position.set(offset * SPACING, 0, -distance * 2.1);
    const centred = Math.max(0, 1 - distance);
    const yaw = item.yaw - offset * 0.34 * Math.min(1, distance) + lean.x * 0.2 * centred;
    item.sheet.rotation.set(lean.y * 0.07 * centred, yaw, item.swing);
    item.sheet.position.set(Math.sin(item.swing) * PIVOT_Y, PIVOT_Y - Math.cos(item.swing) * PIVOT_Y, 0);
    bendSheet(item.geometry, 0.022 + Math.min(0.07, Math.abs(item.spin) * 0.008));
    return !isStill(item.yaw, item.spin, item.rest) || !isStill(item.swing, item.swingSpeed, swingPull(item));
  }

  function draw(time) {
    for (const dt of timeSteps(lastTime ? time - lastTime : 16)) advance(dt);
    lastTime = time;
    const target = focus + ringOffset(current, focus, count);
    const rowStill = isStill(focus, focusSpeed, target);
    if (rowStill) [focus, focusSpeed] = [current, 0];
    const leaning = Math.abs(lean.toX - lean.x) + Math.abs(lean.toY - lean.y) > 0.002;
    const moving = items.map(place).includes(true);
    renderer.render(scene, camera);
    frame = moving || leaning || !rowStill || grab ? requestAnimationFrame(draw) : 0;
    canvas.dataset.moving = String(Boolean(frame));
  }

  function resize() {
    const [width, height] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const slope = 2 * Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max((MAX_WIDTH * 1.13) / (slope * camera.aspect), VIEW_HEIGHT / slope);
    camera.position.set(0, CENTER_Y, distance);
    camera.lookAt(0, CENTER_Y, 0);
    camera.updateProjectionMatrix();
    scene.fog.near = distance + 0.6;
    scene.fog.far = distance + 7;
    wake();
  }

  /** Without animation: everything is already in its place. */
  function settle() {
    [focus, focusSpeed] = [current, 0];
    for (const item of items) [item.yaw, item.spin] = [item.rest, 0];
  }
  function show(index, back) {
    current = index;
    items.forEach((item, i) => {
      item.rest = restingYaw(item.yaw, item.spin, i === index && back);
    });
    if (reducedMotion) settle();
    wake();
  }

  const raycaster = new Raycaster();
  function indexUnder({ clientX, clientY }) {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), camera);
    const sheets = items.filter((item) => item.hanger.visible).flatMap((item) => [item.front, item.back]);
    return raycaster.intersectObjects(sheets)[0]?.object.userData.index;
  }
  function onDown(event) {
    const index = indexUnder(event);
    if (index === undefined) return;
    grab = { id: event.pointerId, index, startX: event.clientX, startY: event.clientY, x: event.clientX, time: event.timeStamp };
    canvas.setPointerCapture(event.pointerId);
    wake();
  }
  function onMove(event) {
    if (event.pointerType === 'mouse' && !reducedMotion) {
      const box = canvas.getBoundingClientRect();
      lean.toX = ((event.clientX - box.left) / box.width) * 2 - 1;
      lean.toY = ((event.clientY - box.top) / box.height) * 2 - 1;
      wake();
    }
    if (event.pointerId !== grab?.id || grab.index !== current) return;
    const item = items[current];
    const turn = (event.clientX - grab.x) * TURN_PER_PIXEL;
    item.yaw += turn;
    item.spin = 0.6 * item.spin + (0.4 * turn * 1000) / Math.max(1, event.timeStamp - grab.time);
    grab.x = event.clientX;
    grab.time = event.timeStamp;
  }
  function onUp(event) {
    if (event.pointerId !== grab?.id) return;
    const { index, startX, startY } = grab;
    grab = null;
    wake();
    const item = items[current];
    if (event.type === 'pointerup' && Math.hypot(event.clientX - startX, event.clientY - startY) < TAP_PIXELS) {
      if (index === current) onTurn(!isBack(item.rest));
      else onSelect(index);
      return;
    }
    if (index !== current) return;
    const wasBack = isBack(item.rest);
    item.spin = clamp(item.spin, MAX_SPIN);
    item.rest = releaseYaw(item.yaw, item.spin, item.rest);
    if (reducedMotion) settle();
    if (isBack(item.rest) !== wasBack) onTurn(!wasBack);
  }
  function onLeave() {
    lean.toX = 0;
    lean.toY = 0;
    wake();
  }
  const listeners = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp, pointerleave: onLeave };
  for (const [type, listener] of Object.entries(listeners)) canvas.addEventListener(type, listener);

  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const screenObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    wake();
  });
  screenObserver.observe(canvas);
  resize();

  return {
    show,
    items,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      screenObserver.disconnect();
      for (const [type, listener] of Object.entries(listeners)) canvas.removeEventListener(type, listener);
      for (const item of items) {
        undress(item);
        item.geometry.dispose();
        item.front.material.dispose();
        item.back.material.dispose();
      }
      for (const resource of [...pieces.map((piece) => piece.geometry), cloth, metal, weave, reflections, renderer]) resource.dispose();
    },
  };
}
