import { describe, expect, it } from 'vitest';
import { hasWebGL } from '../../src/lib/webgl.js';

const fakeDocument = (getContext) => ({ createElement: () => ({ getContext }) });

describe('hasWebGL', () => {
  it('devuelve true si hay WebGL2', () => {
    expect(hasWebGL(fakeDocument((type) => (type === 'webgl2' ? {} : null)))).toBe(true);
  });

  it('devuelve true si solo hay WebGL1', () => {
    expect(hasWebGL(fakeDocument((type) => (type === 'webgl' ? {} : null)))).toBe(true);
  });

  it('devuelve false si no hay WebGL', () => {
    expect(hasWebGL(fakeDocument(() => null))).toBe(false);
  });

  it('devuelve false si el navegador lanza un error', () => {
    expect(
      hasWebGL(
        fakeDocument(() => {
          throw new Error('GPU bloqueada');
        }),
      ),
    ).toBe(false);
  });

  it('devuelve false sin document (por ejemplo, en el servidor)', () => {
    expect(hasWebGL(undefined)).toBe(false);
  });
});
