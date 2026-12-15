import { useEffect, useMemo, useRef, useState } from 'react';
import { CatmullRomCurve3, Color, Quaternion, Vector3 } from 'three';
import { extend, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { BallCollider, CuboidCollider, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import cardModelUrl from '../../assets/card.glb?url';
import { createBandTexture } from './bandTexture.js';
import { lerpFactor } from './lerpFactor.js';

extend({ MeshLineGeometry, MeshLineMaterial });

const SEGMENT_PROPS = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 2, linearDamping: 2 };
const BAND_LABEL = 'MANUEL MENDOZA · QA AUTOMATION · ';
// Positive repeat: a negative one (-3) flipped the texture but put a wrap seam at the end of the
// strap, where the GPU picked a blurry mip level and drew a dark diagonal wedge over the ring.
// The text is mirrored in the canvas instead (bandTexture.js), so it still reads correctly.
const BAND_REPEAT = [3, 1];
// Card-local point of the ring where the strap is attached (same anchor as the spherical joint).
const RING_ANCHOR = [0, 1.45, 0];
// The strap is drawn from the ring itself, not from the joint body: when the card is pulled fast the
// joint lags a few frames behind and the strap's end came loose from the ring or was cut diagonally.
// The end sits just behind the ring (whose depth spans z -0.12 to 0.02), so the ring covers the cut end
// without intersecting it, and the strap leaves along the card's own up axis.
const STRAP_END = new Vector3(0, 1.45, -0.14);
const STRAP_EXIT = new Vector3(0, 1.75, -0.08);
const CURVE_POINTS = 32;
// Must be a THREE.Color: with React Three Fiber 9 a color string reaches MeshLineMaterial as a number,
// the vec3 uniform receives an invalid value and the strap renders black (invisible on the dark background).
const BAND_COLOR = new Color('white');

/** Lanyard + physical card. Based on the open-source React Three Fiber lanyard example. */
export default function Band({ maxSpeed = 50, minSpeed = 10 }) {
  const band = useRef();
  const fixed = useRef();
  const j1 = useRef();
  const j2 = useRef();
  const j3 = useRef();
  const card = useRef();

  // Reused every frame: allocating vectors inside useFrame would create garbage at 60 fps.
  const vectors = useMemo(
    () => ({ vec: new Vector3(), ang: new Vector3(), rot: new Vector3(), dir: new Vector3(), quat: new Quaternion() }),
    [],
  );
  const curve = useMemo(() => {
    const c = new CatmullRomCurve3([new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()]);
    c.curveType = 'chordal';
    return c;
  }, []);
  const bandTexture = useMemo(() => createBandTexture(BAND_LABEL), []);
  useEffect(() => () => bandTexture.dispose(), [bandTexture]);

  const { nodes, materials } = useGLTF(cardModelUrl);
  const { width, height } = useThree((state) => state.size);
  const [dragged, setDragged] = useState(false);
  const [hovered, setHovered] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], RING_ANCHOR]);

  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = dragged ? 'grabbing' : 'grab';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    const { vec, ang, rot, dir, quat } = vectors;
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    }
    if (!fixed.current || !band.current) return;

    [j1, j2].forEach((ref) => {
      if (!ref.current.lerped) ref.current.lerped = new Vector3().copy(ref.current.translation());
      const target = ref.current.translation();
      ref.current.lerped.lerp(target, lerpFactor(delta, ref.current.lerped.distanceTo(target), minSpeed, maxSpeed));
    });
    const cardPosition = card.current.translation();
    quat.copy(card.current.rotation());
    curve.points[0].copy(STRAP_END).applyQuaternion(quat).add(cardPosition);
    curve.points[1].copy(STRAP_EXIT).applyQuaternion(quat).add(cardPosition);
    curve.points[2].copy(j2.current.lerped);
    curve.points[3].copy(j1.current.lerped);
    curve.points[4].copy(fixed.current.translation());
    // Evenly spaced along the length: with getPoints the short ring segment stretched the texture.
    band.current.geometry.setPoints(curve.getSpacedPoints(CURVE_POINTS));
    ang.copy(card.current.angvel());
    rot.copy(card.current.rotation());
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
  });

  const startDrag = (event) => {
    event.target.setPointerCapture(event.pointerId);
    setDragged(new Vector3().copy(event.point).sub(vectors.vec.copy(card.current.translation())));
  };
  // Also runs on pointercancel / lostpointercapture (an incoming call, a system gesture, the pointer
  // leaving the window): without it the card stayed glued to the last pointer position.
  const endDrag = (event) => {
    if (event.target.hasPointerCapture?.(event.pointerId)) event.target.releasePointerCapture(event.pointerId);
    setDragged(false);
  };

  return (
    <>
      <group position={[0, 4, 0]}>
        <RigidBody ref={fixed} {...SEGMENT_PROPS} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...SEGMENT_PROPS}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...SEGMENT_PROPS}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...SEGMENT_PROPS}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...SEGMENT_PROPS} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            scale={2.25}
            position={[0, -1.2, -0.05]}
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
            onPointerDown={startDrag}
          >
            <mesh geometry={nodes.card.geometry}>
              <meshPhysicalMaterial
                map={materials['base.001'].map}
                map-anisotropy={16}
                clearcoat={1}
                clearcoatRoughness={0.15}
                roughness={0.3}
                metalness={0.5}
              />
            </mesh>
            <mesh geometry={nodes.clip.geometry} material={materials.metal} material-roughness={0.3} />
            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color={BAND_COLOR}
          resolution={[width, height]}
          useMap
          map={bandTexture}
          repeat={BAND_REPEAT}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}

useGLTF.preload(cardModelUrl);
