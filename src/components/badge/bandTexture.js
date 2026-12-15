import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

const BAND_WIDTH = 1024;
const BAND_HEIGHT = 128;

/**
 * Draws the lanyard strap in a canvas, so the site has no external image dependency
 * (the old version loaded it from a Cloudinary account).
 */
export function createBandTexture(label, doc = globalThis.document) {
  const canvas = doc.createElement('canvas');
  canvas.width = BAND_WIDTH;
  canvas.height = BAND_HEIGHT;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, BAND_WIDTH, 0);
  gradient.addColorStop(0, '#14d4e6');
  gradient.addColorStop(0.5, '#ff1493');
  gradient.addColorStop(1, '#14d4e6');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, BAND_WIDTH, BAND_HEIGHT);

  ctx.fillStyle = '#050605';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 24, BAND_HEIGHT / 2);

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
