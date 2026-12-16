import { describe, expect, it, vi } from 'vitest';
import { DURATION, GREYS, burst, draw, schedule, step } from '../../src/lib/fireworks.js';

const seq = (values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('fuegos artificiales en blanco y negro (spec 09)', () => {
  it('solo usa grises', () => {
    expect(GREYS.every((g) => g >= 0 && g <= 255)).toBe(true);
    const sparks = burst(100, 50, 30, seq([0.1, 0.5, 0.9]));
    expect(sparks).toHaveLength(30);
    expect(sparks.every((s) => GREYS.includes(s.grey) && s.x === 100 && s.y === 50 && s.life === 1)).toBe(true);
  });

  it('las chispas caen con gravedad y desaparecen al apagarse', () => {
    const [spark] = burst(0, 0, 1, () => 0);
    const vy = spark.vy;
    expect(step([spark], 0.1)).toHaveLength(1);
    expect(spark.vy).toBeGreaterThan(vy * 0.985);
    expect(step([{ ...spark, life: 0.01 }], 0.1)).toEqual([]);
    expect(burst(0, 0).length).toBe(60);
  });

  it('programa 3 estallidos repartidos dentro de la duración', () => {
    const bursts = schedule(800, 600, () => 0.5);
    expect(bursts.map((b) => b.at)).toEqual([0, 0.6, 1.2]);
    expect(bursts.every((b) => b.at < DURATION)).toBe(true);
    expect(bursts.map((b) => b.x)).toEqual([200, 400, 600]);
    expect(schedule(800, 600).length).toBe(3);
  });

  it('dibuja desvaneciendo el cuadro anterior hacia transparente, sin pintar negro encima de la tarjeta', () => {
    const ops = [];
    const ctx = {
      set globalCompositeOperation(v) {
        ops.push(`op:${v}`);
      },
      set fillStyle(v) {
        ops.push(`fill:${v}`);
      },
      fillRect: vi.fn(),
    };
    draw(
      ctx,
      [
        { x: 10, y: 10, grey: 200, life: 0.5 },
        { x: 0, y: 0, grey: 140, life: -1 },
      ],
      100,
      80,
    );
    expect(ops).toEqual([
      'op:destination-out',
      'fill:rgba(0, 0, 0, 0.22)',
      'op:source-over',
      'fill:rgba(200, 200, 200, 0.50)',
      'fill:rgba(140, 140, 140, 0.00)',
    ]);
    expect(ctx.fillRect).toHaveBeenCalledTimes(3);
  });
});
