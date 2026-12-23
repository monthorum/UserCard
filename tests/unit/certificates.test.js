import { readFile } from 'node:fs/promises';
import { readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { certificateCards, longDate, ringOffset, wrapIndex } from '../../src/lib/certificates.js';
import {
  clamp,
  isBack,
  isStill,
  releaseYaw,
  restingYaw,
  softLimit,
  spring,
  timeSteps,
} from '../../src/components/certificados/certMotion.js';

const FOLDER = new URL('../../public/certificados/', import.meta.url);

/** Chunks of a WebP file: [name, bytes]. */
function webpChunks(file) {
  expect(file.toString('latin1', 0, 4) + file.toString('latin1', 8, 12)).toBe('RIFFWEBP');
  const chunks = [];
  for (let i = 12; i < file.length; i += 8 + file.readUInt32LE(i + 4) + (file.readUInt32LE(i + 4) % 2))
    chunks.push([file.toString('latin1', i, i + 4), file.subarray(i + 8, i + 8 + file.readUInt32LE(i + 4))]);
  return chunks;
}

describe('Datos de los certificados (spec 18)', () => {
  it('escribe la fecha en español', () => {
    expect(longDate('2020-01-03')).toBe('3 de enero de 2020');
  });

  it('muestra solo los que tienen documento, en el orden del sitio y con un identificador fijo', () => {
    const cards = certificateCards([
      { name: 'C', type: 'curso', image: 'certificados/k6.webp' },
      { name: 'Sin imagen', type: 'certificación' },
      { name: 'T', type: 'título', image: 'certificados/aiep.webp' },
    ]);
    expect(cards.map(({ name, id }) => [name, id])).toEqual([
      ['T', 'aiep'],
      ['C', 'k6'],
    ]);
  });

  it('la fila es circular y usa el camino más corto', () => {
    expect([wrapIndex(-1, 13), wrapIndex(13, 13), wrapIndex(5, 13)]).toEqual([12, 0, 5]);
    expect([ringOffset(12, 0, 13), ringOffset(1, 12, 13), ringOffset(3, 3, 13)]).toEqual([-1, 2, 0]);
  });
});

describe('Imágenes publicadas (spec 18)', () => {
  const cards = certificateCards(profile.certifications);

  it('cada archivo de la carpeta corresponde a un certificado del perfil, y al revés', () => {
    expect(readdirSync(FOLDER).sort()).toEqual(cards.map((card) => `${card.id}.webp`).sort());
  });

  it.each(cards.map((card) => [card.id, card]))(
    '%s pesa menos de 300 KB, mide lo que dice el perfil y no trae metadatos',
    async (id, card) => {
      const url = new URL(`${id}.webp`, FOLDER);
      expect(statSync(url).size).toBeLessThan(300 * 1024);
      const chunks = webpChunks(await readFile(url));
      // Only the picture: no EXIF, XMP or color profile chunks.
      expect(chunks.map(([name]) => name)).toEqual(['VP8 ']);
      const [[, picture]] = chunks;
      expect([picture.readUInt16LE(6) & 0x3fff, picture.readUInt16LE(8) & 0x3fff]).toEqual([card.width, card.height]);
    },
  );

  it('el repositorio no tiene PDF de certificados', () => {
    expect(readdirSync(FOLDER).filter((file) => !file.endsWith('.webp'))).toEqual([]);
  });
});

describe('Movimiento de las láminas (spec 18)', () => {
  it('el resorte llega a su lugar y se detiene', () => {
    let state = [0, 0];
    for (let i = 0; i < 600; i++) state = spring(...state, Math.PI, 38, 7.2, 1 / 60);
    expect(state[0]).toBeCloseTo(Math.PI, 3);
    expect(isStill(...state, Math.PI)).toBe(true);
    expect(isStill(0, 0, 1)).toBe(false);
    expect(isStill(1, 1, 1)).toBe(false);
  });

  it('dura lo mismo en un equipo rápido y en uno lento', () => {
    const after = (milliseconds, frames) => {
      let state = [0, 0];
      for (let i = 0; i < frames; i++) for (const dt of timeSteps(milliseconds)) state = spring(...state, Math.PI, 38, 7.2, dt);
      return state[0];
    };
    // Half a second of motion at 60, 10 and 2 frames per second.
    expect(after(100, 5)).toBeCloseTo(after(1000 / 60, 30), 5);
    expect(after(500, 1)).toBeCloseTo(after(1000 / 60, 30), 5);
    expect(timeSteps(0)).toEqual([0]);
    // Back from a hidden tab: at most two seconds.
    expect(timeSteps(3_600_000).reduce((sum, dt) => sum + dt)).toBeCloseTo(2);
  });

  it('sabe qué cara se ve y elige el reposo más cercano según el giro', () => {
    expect([0, Math.PI, -Math.PI, 2 * Math.PI].map(isBack)).toEqual([false, true, true, false]);
    expect(restingYaw(0.2, 0, false)).toBe(0);
    expect(restingYaw(0, 1, true)).toBeCloseTo(Math.PI);
    expect(restingYaw(0, -1, true)).toBeCloseTo(-Math.PI);
    // Back to the front by the way it came: the strap untwists.
    expect(restingYaw(Math.PI, 5, false)).toBe(0);
    expect(restingYaw(-Math.PI, -5, false)).toBeCloseTo(0);
  });

  it('al soltarla con impulso pasa a la cara siguiente, y la velocidad tiene tope', () => {
    expect(releaseYaw(0.4, 0, 0)).toBe(0);
    expect(releaseYaw(0.4, 10, 0)).toBeCloseTo(Math.PI);
    // Found by the CI: a long and fast drag must not go all the way around, back to the same side.
    for (const speed of [0, 4, 14]) expect(releaseYaw(3, speed, 0), `velocidad ${speed}`).toBeCloseTo(Math.PI);
    for (const speed of [0, -4, -14]) expect(releaseYaw(Math.PI - 3, speed, Math.PI), `velocidad ${speed}`).toBeCloseTo(0);
    expect([softLimit(0, 1), softLimit(100, 0.9), softLimit(-100, 0.9)]).toEqual([0, 0.9, -0.9]);
    expect([clamp(50, 14), clamp(-50, 14), clamp(3, 14)]).toEqual([14, -14, 3]);
  });
});
