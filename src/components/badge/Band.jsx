import { useEffect, useMemo, useRef, useState } from 'react';
import { Quaternion, Vector3 } from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { BallCollider, CuboidCollider, RigidBody, useBeforePhysicsStep, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import cardModelUrl from '../../assets/card.glb?url';
import { createFabricMap, createStitchMap, createWeaveNormalMap } from './fabricTexture.js';
import { lerpFactor } from './lerpFactor.js';
import { createStrapPath, STRAP_WIDTH, updateStrapPath } from './strapPath.js';
import { recordStrapStats } from './strapStats.js';
import { createYawTracker, yawSpring } from './cardFlip.js';
import { DEFAULT_STRAP_VARIANT } from './strapVariant.js';
import { Strap } from './Strap.jsx';

const SEGMENT_PROPS = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 2, linearDamping: 2 };
const BAND_LABEL = 'MANUEL MENDOZA · QA AUTOMATION · ';
// Card-local point of the ring where the strap is attached (same anchor as the spherical joint).
const RING_ANCHOR = [0, 1.45, 0];

/** Lanyard + physical card. Based on the open-source React Three Fiber lanyard example. */
export default function Band({
  maxSpeed = 50,
  minSpeed = 10,
  variant = DEFAULT_STRAP_VARIANT,
  flipped = false,
  strapStats = null,
  hiddenBug = null,
}) {
  const strap = useRef();
  const fixed = useRef();
  const j1 = useRef();
  const j2 = useRef();
  const j3 = useRef();
  const card = useRef();

  // Reused every frame: allocating inside useFrame would create garbage at 60 fps.
  const vectors = useMemo(
    () => ({
      vec: new Vector3(),
      ang: new Vector3(),
      dir: new Vector3(),
      quat: new Quaternion(),
      stepAng: new Vector3(),
      stepQuat: new Quaternion(),
    }),
    [],
  );
  const path = useMemo(() => createStrapPath(), []);
  const yaw = useMemo(() => createYawTracker(), []);
  const fabric = useMemo(() => createFabricMap(BAND_LABEL), []);
  const fabricBack = useMemo(() => createFabricMap(BAND_LABEL, undefined, { mirror: true }), []);
  const weave = useMemo(() => createWeaveNormalMap(), []);
  const stitches = useMemo(() => createStitchMap(), []);
  useEffect(() => () => stitches.dispose(), [stitches]);
  useEffect(() => () => fabric.dispose(), [fabric]);
  useEffect(() => () => fabricBack.dispose(), [fabricBack]);
  useEffect(() => () => weave.dispose(), [weave]);

  const { nodes, materials } = useGLTF(cardModelUrl);
  const [dragged, setDragged] = useState(false);
  const [hovered, setHovered] = useState(false);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
  useSphericalJoint(j3, card, [[0, 0, 0], RING_ANCHOR]);

  // ?debug=cinta: the tests can spin the card around the strap (spec 09), which a headless GPU can't do by mouse.
  useEffect(() => {
    if (!strapStats) return undefined;
    globalThis.__spinCard = (speed) => card.current?.setAngvel({ x: 0, y: speed, z: 0 }, true);
    return () => delete globalThis.__spinCard;
  }, [strapStats]);

  useEffect(() => {
    if (!hovered) return undefined;
    document.body.style.cursor = dragged ? 'grabbing' : 'grab';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    const { vec, ang, dir, quat } = vectors;
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
    }
    if (!fixed.current || !strap.current) return;

    [j1, j2].forEach((ref) => {
      if (!ref.current.lerped) ref.current.lerped = new Vector3().copy(ref.current.translation());
      const target = ref.current.translation();
      ref.current.lerped.lerp(target, lerpFactor(delta, ref.current.lerped.distanceTo(target), minSpeed, maxSpeed));
    });
    // The strap starts at the card's ring (moved and rotated with the card), never at the joint body,
    // which lags behind when the card is pulled fast.
    quat.copy(card.current.rotation());
    updateStrapPath(path, variant, {
      cardPosition: card.current.translation(),
      cardQuaternion: quat,
      j2: j2.current.lerped,
      j1: j1.current.lerped,
      fixed: fixed.current.translation(),
      yawHint: yaw.yaw,
    });
    strap.current.update(path);
    const angularSpeed = ang.copy(card.current.angvel()).length();
    // Spec 09: the zigzag of a hard spin is a game, not a bug to fix.
    // The back (QR) rests half a turn away: the twist is measured from the side the card rests on,
    // or flipping the card would count as the zigzag (issue #60: the game started on every flip).
    hiddenBug?.update(delta, angularSpeed, path.twist - (flipped ? Math.PI : 0));
    if (strapStats) recordStrapStats(strapStats, path, STRAP_WIDTH, angularSpeed);
  });

  // Turn toward the front, or toward the back (QR) when flipped, once per physics step (fixed 1/60 s),
  // not once per rendered frame: a per-frame nudge made a slow device, or the CI runner that was
  // measured 2× slower (issue #60), turn and unwind the card more slowly. The card is woken up so
  // the turn also starts when the physics had put it to sleep.
  const flippedRef = useRef(flipped);
  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);
  useBeforePhysicsStep(() => {
    if (!card.current) return;
    const { stepAng, stepQuat } = vectors;
    stepAng.copy(card.current.angvel());
    stepQuat.copy(card.current.rotation());
    card.current.setAngvel({ x: stepAng.x, y: stepAng.y + yawSpring(yaw, stepQuat, flippedRef.current), z: stepAng.z }, true);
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
      <Strap
        ref={strap}
        map={fabric}
        backMap={fabricBack}
        normalMap={weave}
        stitchMap={stitches}
        maxPoints={path.points.length}
        lit={variant !== 'a'}
        sewn={variant !== 'b'}
      />
    </>
  );
}

useGLTF.preload(cardModelUrl);
