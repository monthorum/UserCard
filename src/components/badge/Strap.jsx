import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { BackSide, Color, FrontSide } from 'three';
import { createRibbonGeometry, updateRibbonGeometry } from './ribbonGeometry.js';
import { LOOP, STRAP_WIDTH, TILE_LENGTH } from './strapPath.js';

const SHEEN = new Color('#bdbdbd');
const WEAVE_REPEAT = [48, 6];
// The stitched patch: a bit narrower than the strap, just outside each sewn layer.
const SEAM_SIZE = [STRAP_WIDTH * 0.86, LOOP.seamTop - LOOP.seamBottom];
const SEAM_Y = (LOOP.seamTop + LOOP.seamBottom) / 2;
const SEAM_Z = LOOP.gap + 0.0015;

/**
 * The strap as a real ribbon mesh: its width is laid along a side vector at every point, so the
 * ends and every cross-section are straight edges (the old camera-facing line drew triangles at
 * the ring when it bent). lit=false is the flat look (variant a); lit=true adds fabric sheen,
 * woven relief and contact shading (variants b and c).
 */
export const Strap = forwardRef(function Strap({ map, backMap, normalMap, stitchMap, maxPoints, lit, sewn }, ref) {
  const geometry = useMemo(() => createRibbonGeometry(maxPoints), [maxPoints]);
  const seam = useRef();
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    normalMap.repeat.set(...WEAVE_REPEAT);
  }, [normalMap]);
  useImperativeHandle(
    ref,
    () => ({
      update(path) {
        updateRibbonGeometry(geometry, path, STRAP_WIDTH, TILE_LENGTH);
        // The stitched patch moves with the sewn loop (it hinges around the ring's bar).
        if (seam.current) {
          seam.current.position.copy(path.loop.position);
          seam.current.quaternion.copy(path.loop.world);
        }
      },
    }),
    [geometry],
  );
  // Two faces share the geometry: the back one has its own texture with the label reversed, so the
  // print reads correctly from behind too (a single double-sided material showed it mirrored).
  return (
    <>
      <StrapFace geometry={geometry} map={map} normalMap={normalMap} lit={lit} side={FrontSide} />
      <StrapFace geometry={geometry} map={backMap} normalMap={normalMap} lit={lit} side={BackSide} />
      {sewn && (
        <group ref={seam}>
          {/* Black box-X stitch on both layers: seen from the front, and from behind when the card is turned. */}
          {[SEAM_Z, -SEAM_Z].map((z) => (
            <mesh key={z} position={[0, SEAM_Y, z]} rotation={[0, z > 0 ? 0 : Math.PI, 0]} frustumCulled={false}>
              <planeGeometry args={SEAM_SIZE} />
              <meshBasicMaterial map={stitchMap} transparent alphaTest={0.4} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
});

function StrapFace({ geometry, map, normalMap, lit, side }) {
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      {lit ? (
        <meshPhysicalMaterial
          map={map}
          normalMap={normalMap}
          normalScale={[0.55, 0.55]}
          roughness={0.86}
          metalness={0}
          sheen={0.35}
          sheenRoughness={0.6}
          sheenColor={SHEEN}
          envMapIntensity={0.75}
          side={side}
          vertexColors
        />
      ) : (
        <meshBasicMaterial map={map} side={side} />
      )}
    </mesh>
  );
}
