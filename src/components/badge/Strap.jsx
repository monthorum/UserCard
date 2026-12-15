import { forwardRef, useEffect, useImperativeHandle, useMemo } from 'react';
import { BackSide, Color, FrontSide } from 'three';
import { createRibbonGeometry, updateRibbonGeometry } from './ribbonGeometry.js';
import { STRAP_WIDTH } from './strapPath.js';
import { FABRIC_HEIGHT, FABRIC_WIDTH } from './fabricTexture.js';

const SHEEN = new Color('#bdbdbd');
// One texture tile covers this much strap, so the fabric keeps its real proportions.
const TILE_LENGTH = STRAP_WIDTH * (FABRIC_WIDTH / FABRIC_HEIGHT);
const WEAVE_REPEAT = [48, 6];

/**
 * The strap as a real ribbon mesh: its width is laid along a side vector at every point, so the
 * ends and every cross-section are straight edges (the old camera-facing line drew triangles at
 * the ring when it bent). lit=false is the flat look (variant a); lit=true adds fabric sheen,
 * woven relief and contact shading (variants b and c).
 */
export const Strap = forwardRef(function Strap({ map, backMap, normalMap, maxPoints, lit }, ref) {
  const geometry = useMemo(() => createRibbonGeometry(maxPoints), [maxPoints]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    normalMap.repeat.set(...WEAVE_REPEAT);
  }, [normalMap]);
  useImperativeHandle(
    ref,
    () => ({
      update(path) {
        updateRibbonGeometry(geometry, path, STRAP_WIDTH, TILE_LENGTH);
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
