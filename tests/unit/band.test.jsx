// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forwardRef, useImperativeHandle } from 'react';
import ReactThreeTestRenderer from '@react-three/test-renderer';
import { BoxGeometry, MeshStandardMaterial, Quaternion, Texture, Vector3 } from 'three';

// --- Physics and asset mocks: the test exercises Band's own logic (drag, frames, cleanup) ---
const bodies = vi.hoisted(() => new Map());
const mode = vi.hoisted(() => ({ hideFixed: false }));
const joints = vi.hoisted(() => ({ rope: vi.fn(), spherical: vi.fn() }));
const texture = vi.hoisted(() => ({ current: null, stitches: null }));
// The physics step callbacks (useBeforePhysicsStep): the tests run them by hand with physics.step().
const physics = vi.hoisted(() => ({ callbacks: new Set(), step: () => {} }));
physics.step = () => physics.callbacks.forEach((cb) => cb());

function makeBody(position = [0, 0, 0]) {
  const pos = new Vector3(...position);
  return {
    translation: vi.fn(() => pos.clone()),
    angvel: vi.fn(() => ({ x: 0.1, y: 0.2, z: 0.3 })),
    rotation: vi.fn(() => ({ x: 0, y: 0.5, z: 0, w: 1 })),
    setAngvel: vi.fn(),
    wakeUp: vi.fn(),
    setNextKinematicTranslation: vi.fn(),
  };
}

vi.mock('@react-three/rapier', () => ({
  RigidBody: forwardRef(function RigidBodyMock({ children, position, type }, ref) {
    const key = position ? position.join(',') : 'fixed';
    if (!bodies.has(key)) bodies.set(key, { body: makeBody(position), types: [] });
    const entry = bodies.get(key);
    entry.types.push(type);
    useImperativeHandle(ref, () => (mode.hideFixed && key === 'fixed' ? null : entry.body));
    return <group position={position}>{children}</group>;
  }),
  BallCollider: () => null,
  CuboidCollider: () => null,
  useRopeJoint: joints.rope,
  useSphericalJoint: joints.spherical,
  useBeforePhysicsStep: (cb) => {
    physics.callbacks.clear();
    physics.callbacks.add(cb);
  },
}));

vi.mock('@react-three/drei', () => {
  const useGLTF = vi.fn(() => ({
    nodes: { card: { geometry: new BoxGeometry() }, clip: { geometry: new BoxGeometry() }, clamp: { geometry: new BoxGeometry() } },
    materials: { 'base.001': { map: new Texture() }, metal: new MeshStandardMaterial() },
  }));
  useGLTF.preload = vi.fn();
  return { useGLTF };
});

// jsdom has no 2D canvas: the fabric map is mocked; the weave normal map is real (pure JS).
vi.mock('../../src/components/badge/fabricTexture.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    createFabricMap: vi.fn(() => {
      texture.current = new Texture();
      texture.current.dispose = vi.fn();
      return texture.current;
    }),
    createStitchMap: vi.fn(() => {
      texture.stitches = new Texture();
      texture.stitches.dispose = vi.fn();
      return texture.stitches;
    }),
  };
});

const { default: Band } = await import('../../src/components/badge/Band.jsx');

const cardBody = () => bodies.get('2,0,0').body;
const findStrap = (r) => r.scene.findAllByType('Mesh').find((m) => m.instance.geometry.attributes.color);
const cardTypes = () => bodies.get('2,0,0').types;
const fakeTarget = (captured = true) => ({
  setPointerCapture: vi.fn(),
  releasePointerCapture: vi.fn(),
  hasPointerCapture: vi.fn(() => captured),
});
const findCardGroup = (renderer) => renderer.scene.findAll((node) => typeof node.props.onPointerDown === 'function')[0];

let renderer;
beforeEach(() => {
  bodies.clear();
  mode.hideFixed = false;
  document.body.style.cursor = 'auto';
});
afterEach(async () => {
  await renderer?.unmount();
  renderer = undefined;
});

describe('Band (cinta y tarjeta 3D)', () => {
  it('arma la cinta: 3 uniones de cuerda, 1 esférica y las mallas de la tarjeta', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    expect(joints.rope).toHaveBeenCalled();
    expect(joints.spherical).toHaveBeenCalled();
    const meshes = renderer.scene.findAllByType('Mesh');
    // card, clip, clamp, the strap's two faces (front and back) and the stitched patch on both layers
    expect(meshes).toHaveLength(7);
  });

  it.each([
    ['a', 2],
    ['b', 0],
    ['c', 2],
  ])('variante %s: %i parches de costura negra, que siguen al lazo cosido', async (variant, count) => {
    renderer = await ReactThreeTestRenderer.create(<Band variant={variant} />);
    const seams = renderer.scene.findAllByType('Mesh').filter((m) => m.instance.geometry.type === 'PlaneGeometry');
    expect(seams).toHaveLength(count);
    if (!count) return;
    expect(seams[0].instance.material.map).toBe(texture.stitches);
    expect(seams[0].instance.material.transparent).toBe(true);
    // One patch on each layer: the front one faces the front, the other one faces the back.
    expect(seams[0].instance.position.z).toBeGreaterThan(0);
    expect(seams[1].instance.position.z).toBeLessThan(0);
    expect(seams[1].instance.rotation.y).toBeCloseTo(Math.PI, 6);
    await renderer.advanceFrames(1, 1 / 60);
    const group = seams[0].instance.parent;
    const { x: qx, y: qy, z: qz, w: qw } = cardBody().rotation();
    const bar = new Vector3(0, 1.553, -0.049).applyQuaternion(new Quaternion(qx, qy, qz, qw)).add(cardBody().translation());
    expect(group.position.distanceTo(bar)).toBeLessThan(1e-6);
  });

  it('con strapStats mide la malla de la cinta en cada cuadro', async () => {
    const strapStats = {};
    renderer = await ReactThreeTestRenderer.create(<Band strapStats={strapStats} />);
    await renderer.advanceFrames(3, 1 / 60);
    expect(strapStats.frames).toBe(3);
    expect(strapStats).toEqual(expect.objectContaining({ maxTwisted: 0, maxReversed: 0 }));
  });

  it('spec 09: cada cuadro alimenta el detector del error oculto con la velocidad angular y la torsión', async () => {
    const hiddenBug = { update: vi.fn() };
    renderer = await ReactThreeTestRenderer.create(<Band hiddenBug={hiddenBug} />);
    await renderer.advanceFrames(2, 1 / 60);
    expect(hiddenBug.update).toHaveBeenCalledTimes(2);
    const [dt, speed, twist] = hiddenBug.update.mock.calls[0];
    expect(dt).toBeCloseTo(1 / 60);
    expect(speed).toBeCloseTo(Math.hypot(0.1, 0.2, 0.3));
    expect(typeof twist).toBe('number');
    // Issue #60: with the card flipped (resting half a turn away) the twist is measured from the back,
    // so flipping never starts the game.
    const front = twist;
    await renderer.update(<Band hiddenBug={hiddenBug} flipped />);
    await renderer.advanceFrames(1, 1 / 60);
    expect(hiddenBug.update.mock.calls.at(-1)[2]).toBeCloseTo(front - Math.PI, 6);
  });

  it('con ?debug=cinta publica window.__spinCard para que las pruebas hagan girar la tarjeta', async () => {
    const strapStats = { series: [] };
    renderer = await ReactThreeTestRenderer.create(<Band strapStats={strapStats} />);
    await renderer.advanceFrames(1, 1 / 60);
    expect(strapStats.series).toHaveLength(1);
    expect(strapStats.maxAngularSpeed).toBeCloseTo(Math.hypot(0.1, 0.2, 0.3));
    globalThis.__spinCard(30);
    expect(cardBody().setAngvel).toHaveBeenCalledWith({ x: 0, y: 30, z: 0 }, true);
    await renderer.unmount();
    renderer = null;
    expect(globalThis.__spinCard).toBeUndefined();
  });

  it.each([
    ['a', 'MeshBasicMaterial'],
    ['b', 'MeshPhysicalMaterial'],
    ['c', 'MeshPhysicalMaterial'],
  ])('la variante %s de la cinta usa %s y respeta la profundidad', async (variant, materialType) => {
    renderer = await ReactThreeTestRenderer.create(<Band variant={variant} />);
    const strap = findStrap(renderer);
    expect(strap.instance.material.type).toBe(materialType);
    // depthTest on: the ring and swivel are drawn in front of the strap, so it looks threaded through.
    expect(strap.instance.material.depthTest).toBe(true);
  });

  it('en cada cuadro actualiza la cinta, y en cada paso de la física amortigua el giro de la tarjeta', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    await renderer.advanceFrames(3, 1 / 60);
    const strap = findStrap(renderer);
    expect(strap.instance.geometry.drawRange.count).toBeGreaterThan(0);
    expect(Array.from(strap.instance.geometry.attributes.position.array).every(Number.isFinite)).toBe(true);
    // Issue #60: the turn is no longer applied per rendered frame…
    expect(cardBody().setAngvel).not.toHaveBeenCalled();
    // …but per physics step (fixed 1/60 s), so it is the same at any frame rate.
    physics.step();
    // The card's yaw (from the mocked quaternion) is pulled back toward the front (0), waking the body.
    const yaw = 2 * Math.atan2(0.5, 1);
    expect(cardBody().setAngvel).toHaveBeenLastCalledWith({ x: 0.1, y: expect.closeTo(0.2 - yaw * 0.125, 6), z: 0.3 }, true);
    expect(cardBody().setNextKinematicTranslation).not.toHaveBeenCalled();
  });

  it('la cinta nace en la argolla de la tarjeta, no en la unión física (que se atrasa al arrastrar)', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band variant="b" />);
    await renderer.advanceFrames(1, 1 / 60);
    const pos = findStrap(renderer).instance.geometry.attributes.position.array;
    // The end of the strap is the midpoint of its first two vertices: just behind the ring's bar.
    const end = new Vector3((pos[0] + pos[3]) / 2, (pos[1] + pos[4]) / 2, (pos[2] + pos[5]) / 2);
    const { x: qx, y: qy, z: qz, w: qw } = cardBody().rotation();
    const bar = new Vector3(0, 1.553, -0.049).applyQuaternion(new Quaternion(qx, qy, qz, qw)).add(cardBody().translation());
    // (The loop hinges around the bar, so only the distance is fixed; the mocked quaternion isn't unit.)
    expect(end.distanceTo(bar)).toBeGreaterThan(0.09);
    expect(end.distanceTo(bar)).toBeLessThan(0.15);
    // The joint body (j3) sits elsewhere: the strap no longer depends on where it lags to.
    expect(end.distanceTo(bodies.get('1.5,0,0').body.translation())).toBeGreaterThan(0.1);
  });

  it('al dar vuelta la tarjeta, la gira hacia su reverso (QR) en vez de hacia el frente', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band flipped />);
    await renderer.advanceFrames(1, 1 / 60);
    physics.step();
    const yaw = 2 * Math.atan2(0.5, 1);
    expect(cardBody().setAngvel).toHaveBeenLastCalledWith({ x: 0.1, y: expect.closeTo(0.2 + (Math.PI - yaw) * 0.125, 6), z: 0.3 }, true);
  });

  it('la cinta tiene dos caras: el frente y el reverso con la etiqueta al derecho', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const faces = renderer.scene.findAllByType('Mesh').filter((m) => m.instance.geometry.attributes.color);
    expect(faces).toHaveLength(2);
    expect(faces[0].instance.geometry).toBe(faces[1].instance.geometry);
    expect(faces.map((f) => f.instance.material.side)).toEqual([0, 1]); // FrontSide, BackSide
    expect(faces[0].instance.material.map).not.toBe(faces[1].instance.material.map);
  });

  it('arrastrar: cambia el cursor, captura el puntero y mueve la tarjeta', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const card = findCardGroup(renderer);
    const target = fakeTarget();

    await renderer.fireEvent(card, 'pointerOver');
    expect(document.body.style.cursor).toBe('grab');

    await renderer.fireEvent(card, 'pointerDown', { target, pointerId: 7, point: new Vector3(2, 1, 0) });
    expect(target.setPointerCapture).toHaveBeenCalledWith(7);
    expect(document.body.style.cursor).toBe('grabbing');
    expect(cardTypes().at(-1)).toBe('kinematicPosition');

    await renderer.advanceFrames(2, 1 / 60);
    expect(cardBody().setNextKinematicTranslation).toHaveBeenCalled();
    expect(cardBody().wakeUp).toHaveBeenCalled();

    await renderer.fireEvent(card, 'pointerUp', { target, pointerId: 7 });
    expect(target.releasePointerCapture).toHaveBeenCalledWith(7);
    expect(document.body.style.cursor).toBe('grab');
    expect(cardTypes().at(-1)).toBe('dynamic');

    await renderer.fireEvent(card, 'pointerOut');
    expect(document.body.style.cursor).toBe('auto');
  });

  it.each(['pointerCancel', 'lostPointerCapture'])('%s suelta la tarjeta (antes quedaba pegada al puntero)', async (eventName) => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const card = findCardGroup(renderer);
    const target = fakeTarget(false);
    await renderer.fireEvent(card, 'pointerDown', { target, pointerId: 3, point: new Vector3() });
    await renderer.fireEvent(card, eventName, { target, pointerId: 3 });
    expect(target.releasePointerCapture).not.toHaveBeenCalled(); // already lost: releasing would throw
    expect(cardTypes().at(-1)).toBe('dynamic');

    cardBody().setNextKinematicTranslation.mockClear();
    await renderer.advanceFrames(2, 1 / 60);
    expect(cardBody().setNextKinematicTranslation).not.toHaveBeenCalled();
  });

  it('no falla si el navegador no tiene hasPointerCapture', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const card = findCardGroup(renderer);
    const target = { setPointerCapture: vi.fn(), releasePointerCapture: vi.fn() };
    await renderer.fireEvent(card, 'pointerDown', { target, pointerId: 1, point: new Vector3() });
    await expect(renderer.fireEvent(card, 'pointerUp', { target, pointerId: 1 })).resolves.toBeUndefined();
    expect(target.releasePointerCapture).not.toHaveBeenCalled();
  });

  it('si la física aún no está lista, el cuadro no hace nada', async () => {
    mode.hideFixed = true;
    renderer = await ReactThreeTestRenderer.create(<Band />);
    await renderer.advanceFrames(2, 1 / 60);
    expect(cardBody().setAngvel).not.toHaveBeenCalled();
  });

  it('el paso de la física no hace nada si la tarjeta aún no existe, y sigue el cambio de lado', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const body = cardBody();
    await renderer.update(<Band flipped />);
    physics.step();
    const yaw = 2 * Math.atan2(0.5, 1);
    expect(body.setAngvel).toHaveBeenLastCalledWith({ x: 0.1, y: expect.closeTo(0.2 + (Math.PI - yaw) * 0.125, 6), z: 0.3 }, true);
    await renderer.unmount();
    renderer = null;
    body.setAngvel.mockClear();
    expect(() => physics.step()).not.toThrow();
  });

  it('libera las texturas de la cinta y de la costura al desmontarse', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band minSpeed={5} maxSpeed={20} />);
    const created = texture.current;
    const stitches = texture.stitches;
    await renderer.unmount();
    renderer = undefined;
    expect(created.dispose).toHaveBeenCalled();
    expect(stitches.dispose).toHaveBeenCalled();
  });
});
