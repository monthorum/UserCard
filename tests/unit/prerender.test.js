import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DIST, HEAD_MARK, inject, main, page, prerender, ROOT_MARK, SSR_ENTRY } from '../../scripts/prerender.js';

const template = `<html><head>${HEAD_MARK}<title>t</title></head><body>${ROOT_MARK}</body></html>`;
const built = `<html><head><link rel="modulepreload" crossorigin href="./assets/v.js">\n<link rel="stylesheet" href="./assets/a.css">${HEAD_MARK}<title>t</title></head><body><noscript>La tarjeta 3D necesita JavaScript.</noscript>${ROOT_MARK}\n<script type="module" crossorigin src="./assets/index.js"></script></body></html>`;

async function fixture(
  entry = `export function render() { return { head: '<link rel="canonical" href="x">', html: '<main>perfil</main>', files: { 'sitemap.xml': 's', 'llms.txt': 'l' } }; }`,
) {
  const dir = await mkdtemp(join(tmpdir(), 'prerender-'));
  await writeFile(join(dir, 'index.html'), template);
  await writeFile(join(dir, 'entry.mjs'), entry);
  return { dist: pathToFileURL(`${dir}/`), ssrEntry: pathToFileURL(join(dir, 'entry.mjs')), dir };
}

describe('prerender', () => {
  it('apunta por defecto a dist/ y dist-ssr/entry-server.js', () => {
    expect(DIST.href.endsWith('/dist/')).toBe(true);
    expect(SSR_ENTRY.href.endsWith('/dist-ssr/entry-server.js')).toBe(true);
  });

  it('inject pone el head y el HTML de la app en sus marcas', () => {
    expect(inject(template, { head: '<meta a>', html: '<p>hola</p>' })).toBe(
      '<html><head><meta a><title>t</title></head><body><div id="root"><p>hola</p></div></body></html>',
    );
  });

  it.each([HEAD_MARK, ROOT_MARK])('falla con un mensaje claro si falta la marca %s', (mark) => {
    expect(() => inject(template.replace(mark, ''), { head: '', html: '' })).toThrow(`dist/index.html no tiene la marca ${mark}`);
  });

  it('page arma una página estática: su título y head, el CSS del build y sin el script de la app (spec 07)', () => {
    const out = page(built, { title: 'Privacidad', head: '<meta p>', html: '<main>aviso</main>' });
    expect(out).toContain('<title>Privacidad</title>');
    expect(out).toContain('<meta p>');
    expect(out).toContain('<div id="root"><main>aviso</main></div>');
    expect(out).toContain('<link rel="stylesheet" href="./assets/a.css">');
    expect(out).not.toContain('<script type="module"');
    expect(out).not.toContain('modulepreload');
    expect(out).not.toContain('noscript');
  });

  it('una página puede traer su propio módulo, aunque el de la app se quite (spec 22)', () => {
    const out = page(built, { title: 'Cómic', head: '', html: '<script type="module" src="../comic.js"></script>' }, 2);
    expect(out.match(/<script type="module"/g)).toHaveLength(1);
    expect(out).toContain('src="../comic.js"');
  });

  it('una página en una subcarpeta sube un nivel los enlaces "./" del template (spec 08)', () => {
    const out = page(built, { title: 'Blog', head: '', html: '<a href="./x.html">x</a>' }, 1);
    expect(out).toContain('<link rel="stylesheet" href="../assets/a.css">');
    expect(out).toContain('<a href="./x.html">x</a>');
  });

  it('escribe las páginas extra antes que los archivos SEO', async () => {
    const { dist, ssrEntry, dir } = await fixture(
      `export function render() { return { head: '', html: '<main>perfil</main>', files: { 'sitemap.xml': 's', 'viejo/x.html': 'r' }, pages: { 'privacidad.html': { title: 'P', head: '<meta p>', html: '<main>aviso</main>' }, 'blog/index.html': { title: 'B', head: '', html: '<main>blog</main>' } } }; }`,
    );
    await expect(prerender({ dist, ssrEntry })).resolves.toEqual(['privacidad.html', 'blog/index.html', 'sitemap.xml', 'viejo/x.html']);
    // Spec 10: a file in a folder no page created (a redirect) gets its folder too.
    expect(await readFile(join(dir, 'viejo', 'x.html'), 'utf8')).toBe('r');
    expect(await readFile(join(dir, 'blog', 'index.html'), 'utf8')).toContain('<main>blog</main>');
    const privacy = await readFile(join(dir, 'privacidad.html'), 'utf8');
    expect(privacy).toContain('<title>P</title>');
    expect(privacy).toContain('<main>aviso</main>');
    expect(privacy).not.toContain('perfil');
  });

  it('escribe index.html con el perfil y los archivos SEO', async () => {
    const { dist, ssrEntry, dir } = await fixture();
    await expect(prerender({ dist, ssrEntry })).resolves.toEqual(['sitemap.xml', 'llms.txt']);
    expect(await readFile(join(dir, 'index.html'), 'utf8')).toContain('<div id="root"><main>perfil</main></div>');
    expect(await readFile(join(dir, 'sitemap.xml'), 'utf8')).toBe('s');
  });

  it('main devuelve 0 y avisa qué escribió; si algo falla devuelve 1 con el error', async () => {
    const { dist, ssrEntry } = await fixture();
    const log = { warn: vi.fn(), error: vi.fn() };
    await expect(main({ dist, ssrEntry }, log)).resolves.toBe(0);
    expect(log.warn).toHaveBeenCalledWith('Prerender OK: index.html, sitemap.xml, llms.txt');
    await expect(main({ dist: new URL('file:///no/existe/'), ssrEntry }, log)).resolves.toBe(1);
    expect(log.error.mock.calls[0][0]).toMatch(/^Prerender falló: /);
  });
});

describe('scripts/prerender.js como comando (después de vite build)', () => {
  it('fija el código de salida y avisa por consola con las rutas por defecto', async () => {
    const { fileURLToPath } = await import('node:url');
    const scriptPath = fileURLToPath(new URL('../../scripts/prerender.js', import.meta.url));
    const originalArgv = process.argv[1];
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    process.argv[1] = scriptPath;
    try {
      vi.resetModules();
      await import('../../scripts/prerender.js');
      // With dist/ from a previous build already prerendered (or no build at all) it reports the
      // failure and writes nothing; right after `vite build` it prerenders. Either way it says so.
      expect([0, 1]).toContain(process.exitCode);
      expect(warn.mock.calls.length + error.mock.calls.length).toBe(1);
    } finally {
      process.argv[1] = originalArgv;
      process.exitCode = undefined;
      warn.mockRestore();
      error.mockRestore();
    }
  });
});
