// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forwardRef, useImperativeHandle } from 'react';
import ReactThreeTestRenderer from '@react-three/test-renderer';
import { BoxGeometry, MeshStandardMaterial, Quaternion, Texture, Vector3 } from 'three';

// --- Physics and asset mocks: the test exercises Band's own logic (drag, frames, cleanup) ---
const bodies = vi.hoisted(() => new Map());
const mode = vi.hoisted(() => ({ hideFixed: false }));
const joints = vi.hoisted(() => ({ rope: vi.fn(), spherical: vi.fn() }));
const texture = vi.hoisted(() => ({ current: null }));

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
}));

vi.mock('@react-three/drei', () => {
  const useGLTF = vi.fn(() => ({
    nodes: { card: { geometry: new BoxGeometry() }, clip: { geometry: new BoxGeometry() }, clamp: { geometry: new BoxGeometry() } },
    materials: { 'base.001': { map: new Texture() }, metal: new MeshStandardMaterial() },
  }));
  useGLTF.preload = vi.fn();
  return { useGLTF };
});

vi.mock('../../src/components/badge/bandTexture.js', () => ({
  createBandTexture: vi.fn(() => {
    texture.current = new Texture();
    texture.current.dispose = vi.fn();
    return texture.current;
  }),
}));

const { default: Band } = await import('../../src/components/badge/Band.jsx');

const cardBody = () => bodies.get('2,0,0').body;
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
    expect(meshes).toHaveLength(4); // card, clip, clamp and the lanyard strap
  });

  it('la cinta usa un THREE.Color (con un string R3F 9 la pintaba negra)', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const strap = renderer.scene.findAllByType('Mesh').find((m) => m.instance.geometry.type === 'MeshLine');
    expect(strap.instance.material.color.isColor).toBe(true);
    expect(strap.instance.material.color.getHexString()).toBe('ffffff');
  });

  it('la cinta respeta la profundidad y repite la textura en positivo (sin cuña oscura en la argolla)', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    const strap = renderer.scene.findAllByType('Mesh').find((m) => m.instance.geometry.type === 'MeshLine');
    // depthTest on: the ring and swivel are drawn in front of the strap, so it looks threaded through.
    expect(strap.instance.material.depthTest).toBe(true);
    // A negative repeat put a texture-wrap seam at the strap's end, rendered as a dark diagonal wedge.
    expect(strap.instance.material.repeat.x).toBeGreaterThan(0);
  });

  it('en cada cuadro actualiza la curva y amortigua el giro de la tarjeta', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    await renderer.advanceFrames(3, 1 / 60);
    const strap = renderer.scene.findAllByType('Mesh').find((m) => m.instance.geometry.type === 'MeshLine');
    expect(strap.instance.geometry.attributes.position.count).toBeGreaterThan(0);
    expect(cardBody().setAngvel).toHaveBeenCalledWith({ x: 0.1, y: 0.2 - 0.5 * 0.25, z: 0.3 });
    expect(cardBody().setNextKinematicTranslation).not.toHaveBeenCalled();
  });

  it('la cinta nace en la argolla de la tarjeta, no en la unión física (que se atrasa al arrastrar)', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band />);
    await renderer.advanceFrames(1, 1 / 60);
    const strap = renderer.scene.findAllByType('Mesh').find((m) => m.instance.geometry.type === 'MeshLine');
    const [x, y, z] = strap.instance.geometry.attributes.position.array;
    const { x: qx, y: qy, z: qz, w: qw } = cardBody().rotation();
    const expected = new Vector3(0, 1.45, -0.14).applyQuaternion(new Quaternion(qx, qy, qz, qw)).add(cardBody().translation());
    expect(x).toBeCloseTo(expected.x, 4);
    expect(y).toBeCloseTo(expected.y, 4);
    expect(z).toBeCloseTo(expected.z, 4);
    // The joint body (j3) sits elsewhere: the strap no longer depends on where it lags to.
    expect(new Vector3(x, y, z).distanceTo(bodies.get('1.5,0,0').body.translation())).toBeGreaterThan(0.1);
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

  it('libera la textura de la cinta al desmontarse', async () => {
    renderer = await ReactThreeTestRenderer.create(<Band minSpeed={5} maxSpeed={20} />);
    const created = texture.current;
    await renderer.unmount();
    renderer = undefined;
    expect(created.dispose).toHaveBeenCalled();
  });
});
