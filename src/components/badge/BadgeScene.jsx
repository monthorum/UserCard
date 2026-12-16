import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import Band from './Band.jsx';

/** 3D scene, loaded lazily so the profile text renders before the heavy 3D bundle. */
export default function BadgeScene({ strapVariant, flipped = false, strapStats = null, hiddenBug = null }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 13], fov: 25 }}
      dpr={[1, 3]}
      aria-label="Credencial 3D de Manuel Mendoza. Arrástrala para moverla."
      role="img"
      data-testid="badge-canvas"
    >
      <ambientLight intensity={Math.PI} />
      <Physics interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
        <Band variant={strapVariant} flipped={flipped} strapStats={strapStats} hiddenBug={hiddenBug} />
      </Physics>
      <Environment background blur={0.75}>
        <color attach="background" args={['#050505']} />
        <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
      </Environment>
    </Canvas>
  );
}
