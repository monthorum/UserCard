import { describe, expect, it } from 'vitest';
import { Quaternion, Vector3 } from 'three';
import { createYawTracker, trackYaw, wrapAngle, yawOf, yawSpring } from '../../src/components/badge/cardFlip.js';

const yawQuat = (yaw) => new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw);

describe('cardFlip', () => {
  it('wrapAngle deja los ángulos entre -π y π', () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI, 9);
    expect(wrapAngle(-Math.PI / 2)).toBeCloseTo(-Math.PI / 2, 9);
    expect(wrapAngle(2 * Math.PI + 0.1)).toBeCloseTo(0.1, 9);
  });

  it('yawOf lee el giro vertical de la tarjeta', () => {
    expect(yawOf(yawQuat(0.4))).toBeCloseTo(0.4, 9);
    expect(yawOf(new Quaternion())).toBe(0);
  });

  it('trackYaw sigue sumando al pasar ±π (no salta a -π)', () => {
    const tracker = createYawTracker();
    let yaw = 0;
    for (let a = 0; a <= 1.5 * Math.PI; a += 0.1) yaw = trackYaw(tracker, yawQuat(a));
    expect(yaw).toBeGreaterThan(Math.PI);
  });

  it('yawSpring empuja hacia el frente (0) o hacia el reverso con el QR (π)', () => {
    expect(yawSpring(createYawTracker(), yawQuat(0.5), false)).toBeCloseTo(-0.5 * 0.125, 9);
    expect(yawSpring(createYawTracker(), yawQuat(0.5), true)).toBeCloseTo((Math.PI - 0.5) * 0.125, 9);
    expect(yawSpring(createYawTracker(), yawQuat(0), true, 1)).toBeCloseTo(Math.PI, 9);
  });

  it('tras un giro extremo el empuje se limita a media vuelta (sin él la tarjeta giraba para siempre)', () => {
    const tracker = createYawTracker();
    for (let a = 0; a <= 30 * Math.PI; a += 0.5) trackYaw(tracker, yawQuat(a));
    expect(tracker.yaw).toBeGreaterThan(90);
    expect(yawSpring(tracker, yawQuat(30 * Math.PI), false)).toBeCloseTo(-Math.PI * 0.125, 9);
    const negative = createYawTracker();
    for (let a = 0; a >= -30 * Math.PI; a -= 0.5) trackYaw(negative, yawQuat(a));
    expect(yawSpring(negative, yawQuat(-30 * Math.PI), true)).toBeCloseTo(Math.PI * 0.125, 9);
  });

  it('al volver al frente deshace el giro en vez de completar una vuelta entera', () => {
    const tracker = createYawTracker();
    for (let a = 0; a <= Math.PI * 0.95; a += 0.1) trackYaw(tracker, yawQuat(a));
    // From ~0.95π, the push toward the front is negative (turn back), not positive (finish 2π).
    expect(yawSpring(tracker, yawQuat(Math.PI * 0.95), false)).toBeLessThan(0);
  });
});
