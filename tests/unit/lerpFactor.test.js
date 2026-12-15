import { describe, expect, it } from 'vitest';
import { lerpFactor } from '../../src/components/badge/lerpFactor.js';

describe('lerpFactor', () => {
  it('a 60 fps avanza poco cuando la unión está cerca y más cuando está lejos', () => {
    expect(lerpFactor(1 / 60, 0, 10, 50)).toBeCloseTo((10 + 0.1 * 40) / 60);
    expect(lerpFactor(1 / 60, 0.5, 10, 50)).toBeCloseTo((10 + 0.5 * 40) / 60);
    expect(lerpFactor(1 / 60, 5, 10, 50)).toBeCloseTo(50 / 60);
  });

  it.each([0.1, 0.5, 2, 30])('nunca pasa de 1 con un cuadro lento de %s s', (delta) => {
    expect(lerpFactor(delta, 1, 10, 50)).toBeLessThanOrEqual(1);
  });

  it('con el factor limitado, 200 cuadros lentos no hacen diverger la cinta', () => {
    let point = 0;
    for (let frame = 0; frame < 200; frame += 1) {
      const target = frame % 2 ? 1 : -1; // the body oscillates every frame
      point += lerpFactor(0.25, Math.abs(target - point), 10, 50) * (target - point);
    }
    expect(Number.isFinite(point)).toBe(true);
    expect(Math.abs(point)).toBeLessThanOrEqual(1);
  });

  it('sin el límite, el mismo caso diverge (regresión que encontré en móvil)', () => {
    let point = 0;
    for (let frame = 0; frame < 200; frame += 1) {
      const target = frame % 2 ? 1 : -1;
      const unclamped = 0.25 * (10 + Math.max(0.1, Math.min(1, Math.abs(target - point))) * 40);
      point += unclamped * (target - point);
    }
    expect(Math.abs(point)).toBeGreaterThan(1e6);
  });
});
