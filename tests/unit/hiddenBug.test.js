import { describe, expect, it, vi } from 'vitest';
import {
  CALM_SPEED,
  CALM_TIME,
  CONSOLE_HINT,
  HALF_TURN_POINTS,
  MIN_ACTIVE,
  SPEED_POINTS,
  ZIGZAG_TWIST,
  createHiddenBug,
} from '../../src/lib/hiddenBug.js';

const DT = 1 / 60;
/** Feeds `seconds` of frames with a fixed angular speed and twist. */
const run = (bug, seconds, speed, twist) => {
  for (let t = 0; t < seconds - 1e-9; t += DT) bug.update(DT, speed, twist);
};

describe('detector del error oculto (spec 09)', () => {
  it('los umbrales salen de la medición: media vuelta de torsión, calma bajo 0,6 rad/s por 1,2 s', () => {
    expect(ZIGZAG_TWIST).toBe(Math.PI);
    expect([CALM_SPEED, CALM_TIME, MIN_ACTIVE, SPEED_POINTS, HALF_TURN_POINTS]).toEqual([0.6, 1.2, 0.5, 10, 50]);
    expect(CONSOLE_HINT).toBe('🐞 Hay un error oculto en la cinta. ¿Lo encuentras?');
  });

  it('un uso normal (torsión ≤ 0,76 rad, medida) no activa nada', () => {
    const bug = createHiddenBug();
    const seen = vi.fn();
    bug.subscribe(seen);
    run(bug, 5, 9, 0.76);
    expect(bug.getSnapshot()).toEqual({ status: 'idle', points: 0, halfTurns: 0, best: 0 });
    expect(seen).not.toHaveBeenCalled();
  });

  it('un giro extremo suma puntos según la velocidad y las medias vueltas, y al calmarse termina', () => {
    const bug = createHiddenBug();
    run(bug, 1, 30, 3.5 * Math.PI);
    const spinning = bug.getSnapshot();
    expect(spinning.status).toBe('spinning');
    expect(spinning.halfTurns).toBe(3);
    // 30 rad/s × 1 s × 10 + 3 half turns × 50 = 450, announced in steps of 5.
    expect(spinning.points).toBeGreaterThanOrEqual(445);
    run(bug, CALM_TIME + 0.05, 0.1, 0.2);
    expect(bug.getSnapshot()).toEqual({ status: 'finished', points: 450, halfTurns: 3, best: 450 });
    run(bug, 2, 40, 5 * Math.PI);
    expect(bug.getSnapshot().status).toBe('finished');
  });

  it('girar más rápido da más puntos', () => {
    const score = (speed) => {
      const bug = createHiddenBug();
      run(bug, 1, speed, 2 * Math.PI);
      run(bug, 1.3, 0, 0);
      return bug.getSnapshot().points;
    };
    expect(score(40)).toBeGreaterThan(score(20));
  });

  it('un zigzag de menos de 0,5 s no cuenta y vuelve a esperar', () => {
    const bug = createHiddenBug();
    run(bug, 0.3, 20, -1.2 * Math.PI);
    expect(bug.getSnapshot().status).toBe('spinning');
    run(bug, CALM_TIME + 0.05, 0.1, 0);
    expect(bug.getSnapshot()).toEqual({ status: 'idle', points: 0, halfTurns: 0, best: 0 });
  });

  it('la calma se reinicia si vuelve a girar antes de 1,2 s', () => {
    const bug = createHiddenBug();
    run(bug, 1, 20, 2 * Math.PI);
    run(bug, 1, 0.1, 0);
    run(bug, 0.1, 5, 0);
    run(bug, 1, 0.1, 0);
    expect(bug.getSnapshot().status).toBe('spinning');
    run(bug, 0.3, 0.1, 0);
    expect(bug.getSnapshot().status).toBe('finished');
  });

  it('"Otra vez" vuelve a esperar y guarda el mejor puntaje de la visita; desuscribirse deja de avisar', () => {
    const bug = createHiddenBug();
    const seen = vi.fn();
    const off = bug.subscribe(seen);
    run(bug, 1, 30, 2 * Math.PI);
    run(bug, 1.3, 0, 0);
    const first = bug.getSnapshot().points;
    bug.restart();
    expect(bug.getSnapshot()).toEqual({ status: 'idle', points: 0, halfTurns: 0, best: first });
    run(bug, 1, 10, 2 * Math.PI);
    run(bug, 1.3, 0, 0);
    expect(bug.getSnapshot().best).toBe(first);
    const calls = seen.mock.calls.length;
    off();
    bug.restart();
    expect(seen.mock.calls.length).toBe(calls);
  });
});
