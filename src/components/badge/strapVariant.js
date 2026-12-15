/**
 * Strap styles that can be compared on the live site with ?cinta=a|b|c:
 *  a — flat, unlit ribbon (the original look) with the woven-fabric texture and a straight end.
 *  b — real 3D ribbon lit by the scene (sheen, weave relief, contact shading), straight end into the ring.
 *  c — like b, but the strap loops around the ring's bar and goes back up behind, like a sewn lanyard.
 */
export const STRAP_VARIANTS = ['a', 'b', 'c'];
export const DEFAULT_STRAP_VARIANT = 'c';

export function parseStrapVariant(search = '') {
  const value = new URLSearchParams(search).get('cinta')?.trim().toLowerCase();
  return STRAP_VARIANTS.includes(value) ? value : DEFAULT_STRAP_VARIANT;
}
