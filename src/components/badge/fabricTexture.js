import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, SRGBColorSpace } from 'three';

export const FABRIC_WIDTH = 2048;
export const FABRIC_HEIGHT = 256;
const EDGE = 14;
const STITCH_INSET = 28;
const LABEL_X = 60;
// The label is fitted into this width, leaving a fixed blank gap (~550 px) before the next repeat.
export const LABEL_MAX_WIDTH = 1500;

/**
 * Woven lanyard texture drawn in a canvas: twill weave, darker hemmed edges, stitching and the label.
 * mirror draws the label reversed: it is printed on the back of the strap, which is seen from behind,
 * so it reads correctly when the strap twists (as when the card is turned to show its QR).
 */
export function createFabricMap(label, doc = globalThis.document, { mirror = false } = {}) {
  const canvas = doc.createElement('canvas');
  canvas.width = FABRIC_WIDTH;
  canvas.height = FABRIC_HEIGHT;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, FABRIC_WIDTH, FABRIC_HEIGHT);

  // Weft threads (fine horizontal lines) and twill diagonals.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  for (let y = 0; y < FABRIC_HEIGHT; y += 4) ctx.fillRect(0, y, FABRIC_WIDTH, 1);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -FABRIC_HEIGHT; x < FABRIC_WIDTH; x += 8) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x + FABRIC_HEIGHT, FABRIC_HEIGHT);
  }
  ctx.stroke();

  // Hemmed edges and stitching.
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, FABRIC_WIDTH, EDGE);
  ctx.fillRect(0, FABRIC_HEIGHT - EDGE, FABRIC_WIDTH, EDGE);
  ctx.strokeStyle = '#8e8e8e';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 10]);
  ctx.beginPath();
  ctx.moveTo(0, STITCH_INSET);
  ctx.lineTo(FABRIC_WIDTH, STITCH_INSET);
  ctx.moveTo(0, FABRIC_HEIGHT - STITCH_INSET);
  ctx.lineTo(FABRIC_WIDTH, FABRIC_HEIGHT - STITCH_INSET);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  if (mirror) {
    // Mirrored within the label's own box, so both faces keep the same blank gap between labels
    // (the folded tail of variant c sits in that gap).
    const width = Math.min(ctx.measureText(label).width || 0, LABEL_MAX_WIDTH);
    ctx.translate(LABEL_X * 2 + width, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillText(label, LABEL_X, FABRIC_HEIGHT / 2, LABEL_MAX_WIDTH);

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 16;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

/** Height of the woven surface at (x, y): twill ridges plus weft threads, values 0..1. */
export function weaveHeight(x, y, size) {
  const twill = Math.sin(((x + y) * 2 * Math.PI * 16) / size);
  const weft = Math.sin((y * 2 * Math.PI * 32) / size);
  return 0.5 + 0.3 * twill + 0.2 * weft;
}

/** Tileable normal map for the weave relief, computed in JS (no canvas readback needed). */
export function createWeaveNormalMap(size = 128, strength = 2.5) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (weaveHeight(x + 1, y, size) - weaveHeight(x - 1, y, size)) * strength;
      const dy = (weaveHeight(x, y + 1, size) - weaveHeight(x, y - 1, size)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      data[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
