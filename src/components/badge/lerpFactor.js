/**
 * How far (0..1) the strap joints move toward the physics bodies in one frame.
 * Faster when the joint is far behind, slower when it is close.
 *
 * Capped at 1: with a slow frame (a phone dropping frames, a tab coming back from the
 * background) delta * speed went above 2, each lerp overshot more than the last and the
 * points flew off to ~1e25, so the strap vanished from the screen.
 */
export function lerpFactor(delta, distance, minSpeed, maxSpeed) {
  const clampedDistance = Math.max(0.1, Math.min(1, distance));
  return Math.min(1, delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)));
}
