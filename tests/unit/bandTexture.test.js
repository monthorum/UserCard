import { describe, expect, it, vi } from 'vitest';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { createBandTexture } from '../../src/components/badge/bandTexture.js';

function fakeDocument() {
  const ctx = {
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillRect: vi.fn(),
    fillText: vi.fn(),
  };
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => ctx) };
  return { doc: { createElement: vi.fn(() => canvas) }, canvas, ctx };
}

describe('createBandTexture', () => {
  it('dibuja la cinta con el texto y la deja lista para repetirse', () => {
    const { doc, canvas, ctx } = fakeDocument();
    const texture = createBandTexture('MANUEL MENDOZA · ', doc);

    expect(doc.createElement).toHaveBeenCalledWith('canvas');
    expect([canvas.width, canvas.height]).toEqual([1024, 128]);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 1024, 128);
    expect(ctx.fillText).toHaveBeenCalledWith('MANUEL MENDOZA · ', 24, 64);
    expect(texture).toBeInstanceOf(CanvasTexture);
    expect(texture.wrapS).toBe(RepeatWrapping);
    expect(texture.wrapT).toBe(RepeatWrapping);
    expect(texture.colorSpace).toBe(SRGBColorSpace);
  });

  it('no usa imágenes externas: todo sale de un canvas local', () => {
    const { doc } = fakeDocument();
    const texture = createBandTexture('', doc);
    expect(texture.image).toBe(doc.createElement.mock.results[0].value);
  });
});
