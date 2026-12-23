/** Motion of the certificates (spec 18): plain numbers, no 3D library. */
const STILL = 0.002;

const STEP = 1 / 60;
/** After a long pause (a hidden tab) the motion does not try to catch up more than this, in seconds. */
const LONGEST = 2;

/**
 * Splits the real time since the last frame into short steps. A slow phone draws fewer frames but the motion
 * lasts the same: with one capped step per frame, it played in slow motion (found by the CI, without a graphics card).
 */
export function timeSteps(milliseconds) {
  const seconds = Math.min(LONGEST, milliseconds / 1000);
  const count = Math.max(1, Math.ceil(seconds / STEP - 1e-6));
  return Array(count).fill(seconds / count);
}

/** One step of a damped spring. Returns the new [value, speed]. */
export function spring(value, speed, target, stiffness, damping, dt) {
  const nextSpeed = speed + ((target - value) * stiffness - speed * damping) * dt;
  return [value + nextSpeed * dt, nextSpeed];
}

export const isStill = (value, speed, target) => Math.abs(target - value) < STILL && Math.abs(speed) < STILL * 2;

/** Half turns to radians: even = front, odd = back. */
export const isBack = (yaw) => Math.abs(Math.round(yaw / Math.PI) % 2) === 1;

/**
 * Resting angle that shows the asked side. From the front it turns in the direction the sheet already moves; from the
 * back it returns the way it came, so the strap untwists instead of adding another turn.
 */
export function restingYaw(yaw, speed, back) {
  const half = Math.round(yaw / Math.PI);
  if (isBack(yaw) === back) return half * Math.PI;
  return (half === 0 ? (speed < 0 ? -1 : 1) : half - Math.sign(half)) * Math.PI;
}

/**
 * Where a released sheet comes to rest. A quick flick carries it to the next side, but if the drag already
 * passed to the other side the speed adds nothing: otherwise a long fast drag went all the way around.
 */
export function releaseYaw(yaw, speed, rest) {
  const dragged = Math.round(yaw / Math.PI);
  return (dragged === Math.round(rest / Math.PI) ? Math.round((yaw + speed * 0.16) / Math.PI) : dragged) * Math.PI;
}

export const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

/** Follows a value freely at first and then ever less, without passing `limit`. */
export const softLimit = (value, limit) => limit * Math.tanh(value / limit);
