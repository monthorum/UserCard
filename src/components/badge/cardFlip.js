/** Wraps an angle to (-π, π]. */
export function wrapAngle(angle) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** Rotation of the card around the vertical axis, from its quaternion. */
export function yawOf(q) {
  return 2 * Math.atan2(q.y, q.w);
}

/**
 * Keeps track of the card's turn as one continuous angle (it can go past ±π), so flipping back
 * undoes the turn instead of finishing a full spin, which would leave the strap twisted a whole turn.
 */
export function createYawTracker() {
  return { yaw: 0, lastRaw: 0 };
}

export function trackYaw(tracker, q) {
  const raw = yawOf(q);
  tracker.yaw += wrapAngle(raw - tracker.lastRaw);
  tracker.lastRaw = raw;
  return tracker.yaw;
}

/**
 * Angular-velocity nudge (rad/s per frame) that turns the card toward its front (0) or its back
 * with the QR (π). gain 0.125 matches the original "always face front" damping of the demo.
 */
export function yawSpring(tracker, q, flipped, gain = 0.125) {
  const target = flipped ? Math.PI : 0;
  // At most half a turn of pull, the same as a flip. After an extreme spin (spec 09) the yaw can be
  // ~100 rad away: an unbounded push (12 rad/s per frame) overshot every frame and the card never stopped.
  const error = Math.max(-Math.PI, Math.min(Math.PI, target - trackYaw(tracker, q)));
  return error * gain;
}
