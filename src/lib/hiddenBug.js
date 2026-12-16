// "El error oculto" (spec 09): when the card spins hard, the strap twists more than half a turn and
// shows a zigzag of points. Instead of fixing it, the visitor earns points for finding it.
// Pure logic, fed once per frame by Band.jsx; the React overlay subscribes to it.

/** The zigzag shows from half a turn of twist (measured: normal use ≤ 0.76 rad, hard flings up to ~3.1 rad). */
export const ZIGZAG_TWIST = Math.PI;
/** The card counts as still below this angular speed (rad/s)… */
export const CALM_SPEED = 0.6;
/** …for this long (s). */
export const CALM_TIME = 1.2;
/** A zigzag shorter than this (s) doesn't count, so it never starts by accident. */
export const MIN_ACTIVE = 0.5;
/** Points per rad/s per second while the zigzag shows, and per half turn reached. */
export const SPEED_POINTS = 10;
export const HALF_TURN_POINTS = 50;
/** The live counter is announced to React in steps, not every frame. */
const EMIT_STEP = 5;

const idle = () => ({ status: 'idle', points: 0, halfTurns: 0, best: 0 });

export function createHiddenBug() {
  let snapshot = idle();
  let raw = 0;
  let active = 0;
  let calm = 0;
  let halfTurns = 0;
  let best = 0;
  const listeners = new Set();

  const emit = (next) => {
    snapshot = { ...next, best };
    for (const listener of listeners) listener();
  };

  const reset = () => {
    raw = 0;
    active = 0;
    calm = 0;
    halfTurns = 0;
  };

  /** One frame: seconds since the last one, the card's angular speed (rad/s) and the strap's twist (rad). */
  function update(dt, angularSpeed, twist) {
    if (snapshot.status === 'finished') return;
    const zigzag = Math.abs(twist) >= ZIGZAG_TWIST;
    if (snapshot.status === 'idle') {
      if (!zigzag) return;
      reset();
      emit({ status: 'spinning', points: 0, halfTurns: 0 });
    }
    if (zigzag) {
      active += dt;
      raw += angularSpeed * dt * SPEED_POINTS;
      halfTurns = Math.max(halfTurns, Math.floor(Math.abs(twist) / Math.PI));
    }
    calm = angularSpeed < CALM_SPEED && !zigzag ? calm + dt : 0;
    const points = Math.round(raw + halfTurns * HALF_TURN_POINTS);
    if (calm >= CALM_TIME) {
      if (active < MIN_ACTIVE) {
        reset();
        emit(idle());
        return;
      }
      best = Math.max(best, points);
      emit({ status: 'finished', points, halfTurns });
      return;
    }
    if (points - snapshot.points >= EMIT_STEP) emit({ status: 'spinning', points, halfTurns });
  }

  /** "Otra vez": back to waiting for the next zigzag; the best score of the visit is kept. */
  function restart() {
    reset();
    emit(idle());
  }

  return {
    update,
    restart,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Console hint for curious QA and developers (spec 09), shown once per page load. */
export const CONSOLE_HINT = '🐞 Hay un error oculto en la cinta. ¿Lo encuentras?';
