import { afterEach, describe, expect, it, vi } from 'vitest';
import jsQR from 'jsqr';
import profile from '../../src/data/profile.json';
import { certificateCards } from '../../src/lib/certificates.js';
import { drawBack, drawFront, drawStrap, loadImage, qrMatrix, wrapText } from '../../src/components/certificados/certTextures.js';
import {
  BAR_Y,
  bendSheet,
  blockGeometry,
  hangerPieces,
  MAX_HEIGHT,
  MAX_WIDTH,
  ringGeometry,
  SHEET_TOP,
  sheetGeometry,
  sheetSize,
  strapGeometry,
} from '../../src/components/certificados/certGeometry.js';

/** A document whose canvases write down what is drawn. Every letter is 20 px wide. */
function fakeDocument() {
  const canvases = [];
  return {
    canvases,
    createElement: () => {
      const texts = [];
      const fills = [];
      const images = [];
      const context = {
        beginPath() {},
        roundRect() {},
        clip() {},
        measureText: (text) => ({ width: text.length * 20 }),
        fillText: (text, x, y) => texts.push({ text, x, y }),
        fillRect: (...box) => fills.push({ color: context.fillStyle, box }),
        drawImage: (...args) => images.push(args),
      };
      const canvas = { getContext: () => context, texts, fills, images };
      canvases.push(canvas);
      return canvas;
    },
  };
}

const cards = certificateCards(profile.certifications);
const base = { name: 'Curso', issuer: 'Instituto', date: '2024-12-09', width: 1100, height: 850 };

afterEach(() => vi.unstubAllGlobals());

describe('Texturas de los certificados (spec 18)', () => {
  it('carga la imagen, y si falla sigue sin romper la escena', async () => {
    class Picture {
      set src(url) {
        this.url = url;
        queueMicrotask(() => (url.includes('mala') ? this.onerror() : this.onload()));
      }
    }
    vi.stubGlobal('Image', Picture);
    expect((await loadImage('buena.webp')).url).toBe('buena.webp');
    expect(await loadImage('mala.webp')).toBeNull();
  });

  it('el frente es el documento completo, con un tope de tamaño para los teléfonos', () => {
    const doc = fakeDocument();
    const big = drawFront('imagen', { width: 2200, height: 1700 }, doc);
    expect([big.width, big.height]).toEqual([1700, 1314]);
    expect(big.images).toEqual([['imagen', 0, 0, 1700, 1314]]);
    vi.stubGlobal('document', doc);
    const small = drawFront('imagen', { width: 864, height: 667 });
    expect([small.width, small.height]).toEqual([864, 667]);
  });

  it('corta el texto por palabras', () => {
    const context = fakeDocument().createElement().getContext();
    expect(wrapText(context, 'uno dos tres', 160)).toEqual(['uno dos', 'tres']);
    expect(wrapText(context, 'palabralarguisima', 40)).toEqual(['palabralarguisima']);
  });

  it('el reverso dice lo mismo que el perfil, y solo lo que el documento trae', () => {
    const doc = fakeDocument();
    const full = drawBack({ ...base, code: 'a'.repeat(40), duration: '19 h' }, doc);
    expect(full.texts.map((t) => t.text)).toEqual([
      'Curso',
      'Instituto',
      '9 de diciembre de 2024 · 19 h',
      'Código del certificado',
      'a'.repeat(36),
      'a'.repeat(4),
    ]);
    vi.stubGlobal('document', doc);
    const bare = drawBack({ ...base, width: 850, height: 1100 });
    expect(bare.texts.map((t) => t.text)).toEqual(['Curso', 'Instituto', '9 de diciembre de 2024']);
    expect([bare.width, bare.height]).toEqual([1000, 1294]);
  });

  it.each(cards.map((card) => [card.id, card]))('el reverso de %s cabe en su lámina', (_id, card) => {
    const canvas = drawBack(card, fakeDocument());
    for (const { text, y } of canvas.texts) expect(y, text).toBeLessThan(canvas.height - 20);
  });

  it('el QR lleva a la verificación del certificado', () => {
    const { url } = cards.find((card) => card.url);
    const matrix = qrMatrix(url);
    const cell = 8;
    const size = (matrix.length + 8) * cell;
    const pixels = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (matrix[Math.floor(y / cell) - 4]?.[Math.floor(x / cell) - 4]) pixels.set([0, 0, 0], (y * size + x) * 4);
    expect(jsQR(pixels, size, size).data).toBe(url);
    const canvas = drawBack({ ...base, url }, fakeDocument());
    expect(canvas.texts.at(-1).text).toBe('Escanéalo para verificar');
    expect(canvas.fills.filter((fill) => fill.color === '#000000')).toHaveLength(matrix.flat().filter(Boolean).length);
  });

  it('la cinta es de grises y tiene sus dos bordes claros', () => {
    const doc = fakeDocument();
    vi.stubGlobal('document', doc);
    const strap = drawStrap();
    expect(new Set(strap.fills.map((fill) => fill.color))).toEqual(new Set(['#151515', '#262626', '#e8e8e8']));
  });
});

describe('Piezas de la cinta y de la lámina (spec 18)', () => {
  const box = (geometry) => {
    geometry.computeBoundingBox();
    return geometry.boundingBox;
  };

  it('cada documento conserva su forma dentro de la misma caja', () => {
    for (const card of cards) {
      const [w, h] = sheetSize(card);
      expect(w / h).toBeCloseTo(card.width / card.height, 5);
      expect(w).toBeLessThanOrEqual(MAX_WIDTH + 1e-9);
      expect(h).toBeLessThanOrEqual(MAX_HEIGHT + 1e-9);
      expect(box(sheetGeometry(card)).max.y).toBeCloseTo(SHEET_TOP);
    }
  });

  it('la lámina se curva como papel', () => {
    const sheet = sheetGeometry(cards[0]);
    bendSheet(sheet, 0.1);
    const { min, max } = box(sheet);
    expect(max.z).toBeCloseTo(0, 5);
    expect(min.z).toBeCloseTo(-0.1 * max.x ** 2, 5);
  });

  it('la cinta abraza la barra de la argolla: pasa por delante, por debajo y por detrás', () => {
    const strap = box(strapGeometry());
    const ring = box(ringGeometry());
    expect(strap.min.y).toBeLessThan(BAR_Y - 0.021);
    expect(strap.min.y).toBeGreaterThan(BAR_Y - 0.06);
    expect(strap.max.z).toBeGreaterThan(0.021);
    expect(strap.min.z).toBeLessThan(-0.021);
    // The ring is wider than the strap, so the strap fits inside it.
    expect(ring.max.x).toBeGreaterThan(strap.max.x);
    const position = strapGeometry().attributes.position;
    for (let i = 2; i < position.count; i += 2) {
      const step = Math.hypot(position.getY(i) - position.getY(i - 2), position.getZ(i) - position.getZ(i - 2));
      expect(step, `tramo ${i / 2}`).toBeLessThan(0.04);
    }
  });

  it('las piezas de metal se tocan entre sí: no queda ninguna en el aire', () => {
    const metal = hangerPieces()
      .filter((piece) => !piece.cloth)
      .map(({ geometry, y }) => ({ min: box(geometry).min.y + y, max: box(geometry).max.y + y }))
      .sort((a, b) => a.min - b.min);
    // From the clip up to the ring, each piece reaches the next one. The crimp closes the strap above.
    const chain = metal.slice(0, -1);
    for (let i = 1; i < chain.length; i++) expect(chain[i].min).toBeLessThan(Math.max(...chain.slice(0, i).map((piece) => piece.max)));
    expect(hangerPieces().filter((piece) => piece.turns)).toHaveLength(2);
    expect(box(blockGeometry(0.3, 0.1, 0.08, 0.02)).max.z).toBeCloseTo(0.04);
  });
});
