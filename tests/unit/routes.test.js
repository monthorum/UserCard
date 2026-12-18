import { describe, expect, it } from 'vitest';
import {
  BLOG_DIR,
  LEGACY_PRIVACY_PATH,
  PRIVACY_DIR,
  TIMELINE_DIR,
  absolute,
  fileOf,
  postDir,
  redirectFiles,
  redirectPage,
  relative,
  tagDir,
} from '../../src/lib/routes.js';

describe('rutas limpias (spec 10)', () => {
  it('cada página es una carpeta con index.html y su URL canónica termina en /', () => {
    expect([PRIVACY_DIR, BLOG_DIR, TIMELINE_DIR]).toEqual(['privacidad/', 'blog/', 'proteccion-de-datos/linea-de-tiempo/']);
    expect(postDir('ariane-5')).toBe('blog/ariane-5/');
    expect(tagDir('istqb')).toBe('blog/etiqueta/istqb/');
    expect(fileOf(postDir('ariane-5'))).toBe('blog/ariane-5/index.html');
    expect(absolute(TIMELINE_DIR)).toBe('https://monthorum.github.io/UserCard/proteccion-de-datos/linea-de-tiempo/');
    expect(LEGACY_PRIVACY_PATH).toBe('privacidad.html');
  });

  it.each([
    ['', 'privacidad/', './privacidad/'],
    ['privacidad/', '', '../'],
    ['blog/', 'blog/a/', './a/'],
    ['blog/a/', 'blog/', '../'],
    ['blog/a/', 'blog/b/', '../b/'],
    ['blog/etiqueta/x/', 'blog/a/', '../../a/'],
    ['blog/etiqueta/x/', '', '../../../'],
    ['proteccion-de-datos/linea-de-tiempo/', 'privacidad/', '../../privacidad/'],
    ['blog/', 'blog/', './'],
  ])('relative(%j, %j) = %j', (from, to, expected) => {
    expect(relative(from, to)).toBe(expected);
  });

  it('la página de redirección lleva al instante a la carpeta nueva, con canonical y un enlace visible, sin scripts', () => {
    const html = redirectPage('blog/ariane-5.html', 'blog/ariane-5/');
    expect(html).toContain('<meta http-equiv="refresh" content="0; url=./ariane-5/" />');
    expect(html).toContain('<link rel="canonical" href="https://monthorum.github.io/UserCard/blog/ariane-5/" />');
    expect(html).toContain('<a href="./ariane-5/">https://monthorum.github.io/UserCard/blog/ariane-5/</a>');
    expect(html).toContain(`content="default-src 'none'"`);
    expect(html).not.toMatch(/<script|<link rel="stylesheet"/);
    expect(redirectPage('privacidad.html', 'privacidad/')).toContain('content="0; url=./privacidad/"');
    expect(redirectPage('blog/etiqueta-istqb.html', 'blog/etiqueta/istqb/')).toContain('url=./etiqueta/istqb/');
  });

  it('redirectFiles arma un archivo por dirección antigua', () => {
    expect(redirectFiles([['privacidad.html', 'privacidad/']])).toEqual({
      'privacidad.html': redirectPage('privacidad.html', 'privacidad/'),
    });
  });
});
