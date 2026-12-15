import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import jpeg from 'jpeg-js';
import jsQR from 'jsqr';
import profile from '../../src/data/profile.json';

/** Extracts the card's front texture (a JPEG embedded in the GLB) and decodes it to RGBA pixels. */
async function cardTexturePixels() {
  const glb = Buffer.from(await readFile(new URL('../../src/assets/card.glb', import.meta.url)));
  const jsonLength = glb.readUInt32LE(12);
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
  const binStart = 20 + jsonLength + 8;
  const view = gltf.bufferViews[gltf.images[0].bufferView];
  const start = binStart + (view.byteOffset ?? 0);
  return jpeg.decode(glb.subarray(start, start + view.byteLength), { useTArray: true, formatAsRGBA: true });
}

describe('QR de la tarjeta 3D', () => {
  it('lleva al mismo LinkedIn que el perfil (antes apuntaba a una URL que no existía)', async () => {
    const { data, width, height } = await cardTexturePixels();
    // The QR is printed white on black: invert so jsQR reads it like a normal dark-on-light code.
    const result = jsQR(new Uint8ClampedArray(data), width, height, { inversionAttempts: 'attemptBoth' });
    expect(result?.data).toBe(profile.contact.linkedin);
  });
});
