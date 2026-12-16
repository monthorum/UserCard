import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DIST, HEAD_MARK, inject, main, prerender, ROOT_MARK, SSR_ENTRY } from '../../scripts/prerender.js';

const template = `<html><head>${HEAD_MARK}<title>t</title></head><body>${ROOT_MARK}</body></html>`;

async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), 'prerender-'));
  await writeFile(join(dir, 'index.html'), template);
  await writeFile(
    join(dir, 'entry.mjs'),
    `export function render() { return { head: '<link rel="canonical" href="x">', html: '<main>perfil</main>', files: { 'sitemap.xml': 's', 'llms.txt': 'l' } }; }`,
  );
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
