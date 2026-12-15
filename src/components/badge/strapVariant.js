/**
 * Strap styles that can be compared on the live site with ?cinta=a|b|c:
 *  a — flat, unlit ribbon with the woven-fabric texture, looped around the ring's bar and sewn shut
 *      with a black box-X stitch (the chosen style, default).
 *  b — real 3D ribbon lit by the scene (sheen, weave relief, contact shading), straight end into the ring.
 *  c — like a, lit like b.
 */
export const STRAP_VARIANTS = ['a', 'b', 'c'];
export const DEFAULT_STRAP_VARIANT = 'a';

export function parseStrapVariant(search = '') {
  const value = new URLSearchParams(search).get('cinta')?.trim().toLowerCase();
  return STRAP_VARIANTS.includes(value) ? value : DEFAULT_STRAP_VARIANT;
}
