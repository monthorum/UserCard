import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { createStrapStatsSummary, recordStrapStats, segmentsCross, strapStats } from '../../src/components/badge/strapStats.js';

const strip = (points, sides) => ({
  count: points.length,
  points: points.map((p) => new Vector3(...p)),
  sides: sides.map((s) => new Vector3(...s).normalize()),
  widths: points.map(() => 1),
});
const up = [0, 0, 0];

describe('segmentsCross', () => {
  it('detecta segmentos que se cruzan y descarta los que no', () => {
    expect(segmentsCross([0, 0], [2, 2], [0, 2], [2, 0])).toBe(true);
    expect(segmentsCross([0, 0], [1, 0], [0, 1], [1, 1])).toBe(false);
  });
});

describe('strapStats', () => {
  it('una cinta recta no tiene defectos', () => {
    const path = strip(
      [up, [0, 1, 0], [0, 2, 0]],
      [
        [1, 0, 0],
        [1, 0, 0],
        [1, 0, 0],
      ],
    );
    expect(strapStats(path, 0.2)).toEqual({
      quads: 2,
      twisted: 0,
      reversed: 0,
      maxSideJump: 0,
      jumpAt: -1,
      reversedAt: -1,
      screenTwisted: 0,
    });
  });

  it('un cuadro con el ancho al revés es un moño (dos triángulos)', () => {
    const path = strip(
      [up, [0, 1, 0]],
      [
        [1, 0, 0],
        [-1, 0.01, 0],
      ],
    );
    const stats = strapStats(path, 0.2, (v) => [v.x, v.y]);
    expect(stats.twisted).toBe(1);
    expect(stats.maxSideJump).toBeGreaterThan(170);
    expect(stats.jumpAt).toBe(0);
    expect(stats.screenTwisted).toBe(1);
  });

  it('un borde que corre hacia atrás es la tela doblada de lado', () => {
    // A tight sideways bend: the inner edge goes backwards.
    const path = strip(
      [up, [0, 0.05, 0]],
      [
        [1, 0, 0],
        [0.2, -1, 0],
      ],
    );
    const stats = strapStats(path, 0.5);
    expect(stats.reversed).toBe(1);
    expect(stats.reversedAt).toBe(0);
  });

  it('spec 09: guarda la velocidad angular y la torsión máximas y, con series, cada cuadro', () => {
    const summary = { series: [] };
    const path = strip(
      [up, [0, 1, 0]],
      [
        [1, 0, 0],
        [1, 0, 0],
      ],
    );
    recordStrapStats(summary, path, 0.2);
    recordStrapStats(summary, { ...path, twist: -4.567 }, 0.2, 12.34);
    expect(summary.maxAngularSpeed).toBe(12.34);
    expect(summary.maxTwist).toBe(4.567);
    expect(summary.series).toEqual([
      [0, 0, 0, 0, 0],
      [12.3, 0, 0, 0, -4.57],
    ]);
  });

  it('cuenta en el resumen los peores valores de cada cuadro', () => {
    const summary = {};
    recordStrapStats(
      summary,
      strip(
        [up, [0, 1, 0]],
        [
          [1, 0, 0],
          [1, 0, 0],
        ],
      ),
      0.2,
    );
    recordStrapStats(
      summary,
      strip(
        [up, [0, 1, 0]],
        [
          [1, 0, 0],
          [-1, 0.01, 0],
        ],
      ),
      0.2,
    );
    expect(summary).toEqual(expect.objectContaining({ frames: 2, maxTwisted: 1, maxReversed: 0 }));
    expect(summary.maxSideJump).toBeGreaterThan(170);
  });
});

describe('createStrapStatsSummary', () => {
  it('solo con ?debug=cinta publica un resumen', () => {
    const target = {};
    expect(createStrapStatsSummary('?debug=cinta', target)).toBe(target.__strapStats);
    expect(createStrapStatsSummary('?debug=otra', {})).toBeNull();
    expect(createStrapStatsSummary()).toBeNull();
  });
});
