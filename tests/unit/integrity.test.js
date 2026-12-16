import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DIST, addIntegrity, main, protect, sri } from '../../scripts/integrity.js';

const hash = (text) => `sha384-${createHash('sha384').update(text).digest('base64')}`;

describe('Subresource Integrity (spec 06)', () => {
  it('sri da el sha384 en base64', () => {
    expect(sri('hola')).toBe(hash('hola'));
    expect(DIST.href.endsWith('/dist/')).toBe(true);
  });

  it('agrega integrity a scripts, modulepreload y hojas de estilo locales, y crossorigin si falta', async () => {
    const html = [
      '<script type="module" crossorigin src="./assets/a.js"></script>',
      '<link rel="modulepreload" crossorigin href="./assets/b.js">',
      '<link rel="stylesheet" href="../assets/c.css" />',
      '<script type="application/ld+json">{}</script>',
      '<link rel="icon" href="./favicon.svg">',
      '<script src="https://www.googletagmanager.com/gtag/js"></script>',
      '<link rel="stylesheet" href="//cdn.example/x.css">',
      '<script src="./ya.js" integrity="sha384-x"></script>',
      '<SCRIPT SRC="./mayus.js"></SCRIPT>',
      '<LINK REL="stylesheet" HREF="./m.css" CROSSORIGIN>',
      '<script src="./otro.js" INTEGRITY="sha384-y"></script>',
    ].join('\n');
    const out = await addIntegrity(html, async (url) => `H(${url})`);
    expect(out).toContain('<script type="module" crossorigin src="./assets/a.js" integrity="H(./assets/a.js)">');
    expect(out).toContain('<link rel="modulepreload" crossorigin href="./assets/b.js" integrity="H(./assets/b.js)">');
    expect(out).toContain('<link rel="stylesheet" href="../assets/c.css" crossorigin integrity="H(../assets/c.css)" />');
    expect(out).toContain('<script type="application/ld+json">{}</script>');
    expect(out).toContain('<link rel="icon" href="./favicon.svg">');
    expect(out).toContain('<script src="https://www.googletagmanager.com/gtag/js"></script>');
    expect(out).toContain('<link rel="stylesheet" href="//cdn.example/x.css">');
    expect(out).toContain('<script src="./ya.js" integrity="sha384-x"></script>');
    // CodeQL: tag and attribute names in upper case are matched too.
    expect(out).toContain('<SCRIPT SRC="./mayus.js" crossorigin integrity="H(./mayus.js)">');
    expect(out).toContain('<LINK REL="stylesheet" HREF="./m.css" CROSSORIGIN integrity="H(./m.css)">');
    expect(out).toContain('<script src="./otro.js" INTEGRITY="sha384-y"></script>');
  });

  it('protect recorre dist/ (también las subcarpetas) y escribe version.json', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sri-'));
    await mkdir(join(dir, 'assets'));
    await mkdir(join(dir, 'blog'));
    await writeFile(join(dir, 'assets', 'a.css'), 'body{}');
    await writeFile(join(dir, 'index.html'), '<link rel="stylesheet" href="./assets/a.css">');
    await writeFile(join(dir, 'blog', 'index.html'), '<link rel="stylesheet" href="../assets/a.css">');
    await writeFile(join(dir, 'notas.txt'), 'x');
    const dist = pathToFileURL(`${dir}/`);
    const info = { version: '9.9.9', commit: 'c', fecha: 'f' };
    await expect(protect({ dist, info })).resolves.toBe(2);
    expect(await readFile(join(dir, 'blog', 'index.html'), 'utf8')).toContain(`integrity="${hash('body{}')}"`);
    expect(JSON.parse(await readFile(join(dir, 'version.json'), 'utf8'))).toEqual(info);
    const log = { warn: vi.fn(), error: vi.fn() };
    await expect(main({ dist, info }, log)).resolves.toBe(0);
    expect(log.warn).toHaveBeenCalledWith('Integridad OK: SRI en 2 páginas y version.json');
    await expect(main({ dist: new URL('file:///no/existe/'), info }, log)).resolves.toBe(1);
    expect(log.error.mock.calls[0][0]).toMatch(/^Integridad falló: /);
  });

  it('un archivo referenciado que falta hace fallar el build', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sri-'));
    await writeFile(join(dir, 'index.html'), '<script src="./falta.js"></script>');
    await expect(protect({ dist: pathToFileURL(`${dir}/`), info: {} })).rejects.toThrow();
  });
});

describe('scripts/integrity.js como comando', () => {
  it('fija el código de salida con las rutas por defecto', async () => {
    const { fileURLToPath } = await import('node:url');
    const argv1 = process.argv[1];
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    process.argv[1] = fileURLToPath(new URL('../../scripts/integrity.js', import.meta.url));
    try {
      vi.resetModules();
      await import('../../scripts/integrity.js');
      expect([0, 1]).toContain(process.exitCode);
      expect(warn.mock.calls.length + error.mock.calls.length).toBe(1);
    } finally {
      process.argv[1] = argv1;
      process.exitCode = undefined;
      warn.mockRestore();
      error.mockRestore();
    }
  });
});
