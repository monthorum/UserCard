import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

/** Reads the JPEG embedded in the GLB and returns how many color components its frame header declares. */
async function cardTextureComponents() {
  const glb = Buffer.from(await readFile(new URL('../../src/assets/card.glb', import.meta.url)));
  const jsonLength = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
  const binStart = 20 + jsonLength + 8;
  const view = gltf.bufferViews[gltf.images[0].bufferView];
  const jpeg = glb.subarray(binStart + (view.byteOffset ?? 0), binStart + (view.byteOffset ?? 0) + view.byteLength);
  for (let i = 2; i < jpeg.length; ) {
    const marker = jpeg[i + 1];
    const length = jpeg.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc2) return jpeg[i + 9]; // SOF0-2: byte 9 = number of components
    i += 2 + length;
  }
  return null;
}

const isGray = (hex) => {
  const full = hex.length === 4 ? hex.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16));
  return r === g && g === b;
};

const COLOR_FILES = [
  'src/styles.css',
  'src/components/badge/fabricTexture.js',
  'src/components/badge/BadgeScene.jsx',
  'index.html',
];

describe('Diseño en blanco y negro', () => {
  it.each(COLOR_FILES)('%s solo usa grises (sin celeste ni rosado)', async (file) => {
    const source = await readFile(new URL(`../../${file}`, import.meta.url), 'utf8');
    const colors = source.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) ?? [];
    expect(colors.length).toBeGreaterThan(0);
    expect(colors.filter((c) => !isGray(c))).toEqual([]);
    // rgb()/rgba() are allowed only as grays (equal channels); hsl() is not allowed at all.
    const rgb = [...source.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/gi)].map((m) => m.slice(1, 4));
    expect(rgb.filter(([r, g, b]) => !(r === g && g === b))).toEqual([]);
    expect(source).not.toMatch(/hsla?\(/i);
  });

  it('la textura de la tarjeta 3D está en escala de grises', async () => {
    // A grayscale JPEG has a single component (luminance): no channel can carry color.
    await expect(cardTextureComponents()).resolves.toBe(1);
  });
});
