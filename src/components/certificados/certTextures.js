import qrcode from 'qrcode-generator';
import { longDate } from '../../lib/certificates.js';

const FONT = 'Inter, system-ui, sans-serif';
const INK = '#f5f5f5';
const SOFT = '#b4b4b4';
const MARGIN = 104;
/** A phone never holds more than this per side of a document, however large the file is. */
const MAX_TEXTURE = 1700;

function newCanvas(width, height, doc) {
  const canvas = doc.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const context = canvas.getContext('2d');
  // Rounded corners: outside of them the texture is transparent.
  context.beginPath();
  context.roundRect(0, 0, canvas.width, canvas.height, canvas.width * 0.012);
  context.clip();
  return [canvas, context];
}

/** Loads the image of a document. Resolves null if it fails: that sheet stays grey and the rest keeps working. */
export function loadImage(url, ImageClass = globalThis.Image) {
  return new Promise((resolve) => {
    const image = new ImageClass();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

/** Front: the real document, as it is. */
export function drawFront(image, { width, height }, doc = globalThis.document) {
  const scale = Math.min(1, MAX_TEXTURE / Math.max(width, height));
  const [canvas, context] = newCanvas(width * scale, height * scale, doc);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function wrapText(context, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
}

/** Modules of the QR that opens the verification of the certificate. */
export function qrMatrix(url) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const size = qr.getModuleCount();
  return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_cell, col) => qr.isDark(row, col)));
}

function drawQr(context, url, x, y, size) {
  const matrix = qrMatrix(url);
  const cell = size / matrix.length;
  context.fillStyle = '#ffffff';
  context.fillRect(x - 32, y - 32, size + 64, size + 64);
  context.fillStyle = '#000000';
  matrix.forEach((row, j) => row.forEach((dark, i) => dark && context.fillRect(x + i * cell, y + j * cell, cell + 0.6, cell + 0.6)));
}

/** Back: what the document says, in greys, with the QR when it can be verified online. */
export function drawBack(certificate, doc = globalThis.document) {
  const { name, issuer, date, duration, code, url, width, height } = certificate;
  const canvasWidth = width > height ? 1280 : 1000;
  const [canvas, context] = newCanvas(canvasWidth, (canvasWidth * height) / width, doc);
  context.fillStyle = '#161616';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const textWidth = url ? 640 : canvas.width - 2 * MARGIN;
  let y = 170;
  const write = (text, font, color, lineHeight) => {
    context.font = `${font} ${FONT}`;
    context.fillStyle = color;
    for (const line of wrapText(context, text, textWidth)) {
      context.fillText(line, MARGIN, y);
      y += lineHeight;
    }
  };
  write(name, '800 62px', INK, 70);
  y += 24;
  write(issuer, '600 40px', INK, 52);
  write([longDate(date), duration].filter(Boolean).join(' · '), '400 36px', SOFT, 60);
  if (code) {
    y = Math.max(y + 40, canvas.height - 330);
    write('Código del certificado', '600 32px', INK, 48);
    // Long identifiers have no spaces: they are cut every 36 characters.
    for (const part of code.match(/.{1,36}/g)) write(part, '400 30px', SOFT, 44);
  }
  if (url) {
    const size = 400;
    const x = canvas.width - size - MARGIN;
    drawQr(context, url, x, 250, size);
    context.fillStyle = SOFT;
    context.font = `400 28px ${FONT}`;
    context.fillText('Escanéalo para verificar', x, 250 + size + 86);
  }
  return canvas;
}

/** Woven black strap with a light line on each edge. */
export function drawStrap(doc = globalThis.document) {
  const canvas = doc.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  for (let y = 0; y < 512; y += 4)
    for (let x = 0; x < 64; x += 4) {
      context.fillStyle = ((x + y) / 4) % 2 ? '#262626' : '#151515';
      context.fillRect(x, y, 4, 4);
    }
  context.fillStyle = '#e8e8e8';
  context.fillRect(3, 0, 3, 512);
  context.fillRect(58, 0, 3, 512);
  return canvas;
}
