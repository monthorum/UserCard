import { describe, expect, it } from 'vitest';
import { isSafeHttpsUrl, isValidEmail } from '../../src/lib/url.js';

describe('isSafeHttpsUrl', () => {
  it.each([
    'https://github.com/p8751771-hue/arcade-vault',
    'https://www.linkedin.com/in/manuel-mendoza-tapia-208823455',
    'https://academy.claude.com/verify/1e327409d4f9f2fe833956abddf45bc1',
  ])('acepta enlaces https: %s', (url) => {
    expect(isSafeHttpsUrl(url)).toBe(true);
  });

  it.each([
    ['javascript: (XSS)', 'javascript:alert(document.cookie)'],
    ['javascript con mayúsculas', 'JaVaScRiPt:alert(1)'],
    ['data: con HTML', 'data:text/html,<script>alert(1)</script>'],
    ['http sin cifrar', 'http://example.com'],
    ['file:', 'file:///etc/passwd'],
    ['relativa', '/admin'],
    ['protocolo relativo', '//evil.example.com'],
    ['vacía', ''],
    ['solo espacios', '   '],
    ['espacios al inicio', ' https://github.com'],
    ['credenciales en la URL', 'https://user:pass@github.com'],
    ['no es texto', 42],
    ['null', null],
    ['undefined', undefined],
  ])('rechaza %s', (_case, url) => {
    expect(isSafeHttpsUrl(url)).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('acepta un correo normal', () => {
    expect(isValidEmail('manuelmendozatapia02@gmail.com')).toBe(true);
  });

  it.each([
    'sin-arroba.com',
    'dos@@arrobas.com',
    'con espacio@gmail.com',
    '<script>@x.com',
    'a@b',
    'mail@dominio.c',
    `${'a'.repeat(250)}@x.com`,
    '',
    null,
  ])('rechaza "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});
