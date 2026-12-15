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
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.5, '#9a9a9a');
  gradient.addColorStop(1, '#ffffff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, BAND_WIDTH, BAND_HEIGHT);

  // Mirrored so the label reads correctly with the strap's positive texture repeat (see Band.jsx).
  ctx.translate(BAND_WIDTH, 0);
  ctx.scale(-1, 1);
  ctx.fillStyle = '#050505';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 24, BAND_HEIGHT / 2);

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
