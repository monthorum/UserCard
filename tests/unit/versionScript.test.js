import { describe, expect, it, vi } from 'vitest';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ROOT,
  buildSection,
  bumpFor,
  changelogSection,
  changelogVersion,
  concordance,
  insertSection,
  main,
  nextVersion,
  parseTitle,
} from '../../scripts/version.js';

const CHANGELOG = '# Changelog\n\nIntro.\n\n## [1.0.0] - 2026-12-16\n\n### Nuevo\n\n- Todo.\n';
const log = () => ({ log: vi.fn(), warn: vi.fn(), error: vi.fn() });

async function repo({ version = '1.0.0', changelog = CHANGELOG, footer = true } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'ver-'));
  await mkdir(join(dir, 'dist'));
  await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'x', version }));
  await writeFile(join(dir, 'package-lock.json'), JSON.stringify({ name: 'x', version, packages: { '': { version } } }));
  await writeFile(join(dir, 'CHANGELOG.md'), changelog);
  await writeFile(join(dir, 'dist', 'version.json'), JSON.stringify({ version }));
  await writeFile(join(dir, 'dist', 'index.html'), footer ? `<footer>v${version} · abc1234</footer>` : '<footer></footer>');
  return { dir, root: pathToFileURL(`${dir}/`) };
}

describe('títulos de PR (spec 06)', () => {
  it.each([
    ['feat: botón', 'minor'],
    ['feat(blog): artículo', 'minor'],
    ['fix: cinta', 'patch'],
    ['fix(#54): cookie', 'patch'],
    ['feat!: nuevo formato', 'major'],
    ['refactor: x BREAKING CHANGE', 'major'],
    ['docs: guía', null],
    ['chore: deps', null],
    ['Spec 09: El error oculto', 'minor'],
    ['Spec 09 (Borrador): El error oculto', null],
    ['fix #54: borrar cookies', 'patch'],
    ['Publicar: privacidad (qa → main)', null],
    ['chore(release): v1.1.0', null],
  ])('"%s" es válido y sube %s', (title, bump) => {
    expect(parseTitle(title)).toEqual({ ok: true, bump });
  });

  it.each(['Arreglo de la cinta', 'feat:sin espacio', 'Spec 9: corto', ''])('"%s" no es válido', (title) => {
    expect(parseTitle(title).ok).toBe(false);
  });

  it('la subida es la mayor de los PR', () => {
    expect(bumpFor(['docs: a', 'fix: b'])).toBe('patch');
    expect(bumpFor(['fix: b', 'Spec 10: c', 'docs: a'])).toBe('minor');
    expect(bumpFor(['feat!: x', 'fix: b'])).toBe('major');
    expect(bumpFor(['docs: a', 'Publicar: x'])).toBeNull();
    expect(nextVersion('1.2.3', 'major')).toBe('2.0.0');
    expect(nextVersion('1.2.3', 'minor')).toBe('1.3.0');
    expect(nextVersion('1.2.3', 'patch')).toBe('1.2.4');
  });
});

describe('CHANGELOG', () => {
  it('lee la primera versión y su sección', () => {
    const md = `${CHANGELOG}\n## [0.9.0] - 2026-01-01\n\n- Viejo.\n`;
    expect(changelogVersion(md)).toBe('1.0.0');
    expect(changelogVersion('# vacío')).toBeNull();
    expect(changelogSection(md, '1.0.0')).toBe('### Nuevo\n\n- Todo.');
    expect(changelogSection(md, '0.9.0')).toBe('- Viejo.');
    expect(changelogSection(md, '2.0.0')).toBeNull();
  });

  it('arma la sección agrupada con enlaces a los PR y la inserta arriba', () => {
    const section = buildSection('1.1.0', '2026-12-20', [
      { number: 60, title: 'Spec 10: gemelo', url: 'https://x/60' },
      { number: 61, title: 'fix #59: cinta', url: 'https://x/61' },
      { number: 62, title: 'docs: guía', url: 'https://x/62' },
      { number: 63, title: 'feat!: datos v2', url: 'https://x/63' },
    ]);
    expect(section).toBe(
      [
        '## [1.1.0] - 2026-12-20',
        '',
        '### Cambios incompatibles',
        '',
        '- feat!: datos v2 ([#63](https://x/63))',
        '',
        '### Nuevo',
        '',
        '- Spec 10: gemelo ([#60](https://x/60))',
        '',
        '### Correcciones',
        '',
        '- fix #59: cinta ([#61](https://x/61))',
        '',
      ].join('\n'),
    );
    const md = insertSection(CHANGELOG, section);
    expect(changelogVersion(md)).toBe('1.1.0');
    expect(md.indexOf('## [1.0.0]')).toBeGreaterThan(md.indexOf('## [1.1.0]'));
    expect(insertSection('# Changelog\n', '## [1.0.0] - x\n')).toBe('# Changelog\n\n## [1.0.0] - x\n');
  });
});

describe('concordancia', () => {
  it('sin problemas cuando todo dice lo mismo; cada diferencia se explica', () => {
    const ok = { pkg: { version: '1.0.0' }, changelog: CHANGELOG, versionJson: { version: '1.0.0' }, indexHtml: 'v1.0.0 · abc' };
    expect(concordance(ok)).toEqual([]);
    expect(concordance({ ...ok, pkg: { version: '1.1.0' }, indexHtml: 'v1.0.0 · abc' })).toEqual([
      'CHANGELOG.md empieza en 1.0.0, package.json dice 1.1.0',
      'dist/version.json dice 1.0.0, package.json dice 1.1.0',
      'el pie de dist/index.html no muestra v1.1.0',
    ]);
  });

  it('el repositorio real concuerda (package.json y CHANGELOG)', async () => {
    const pkg = JSON.parse(await readFile(new URL('package.json', ROOT), 'utf8'));
    expect(changelogVersion(await readFile(new URL('CHANGELOG.md', ROOT), 'utf8'))).toBe(pkg.version);
  });
});

describe('main', () => {
  it('title: 0 con un título válido, 1 y una explicación con uno inválido', async () => {
    expect(await main(['title', 'Spec 06: versiones'])).toBe(0);
    const l = log();
    expect(await main(['title', 'cosas'], { log: l })).toBe(1);
    expect(l.error.mock.calls[0][0]).toContain('Título no convencional: "cosas"');
    expect(await main(['title'], { log: log() })).toBe(1);
  });

  it('check: 0 si concuerdan, 1 con cada problema', async () => {
    const good = await repo();
    const l = log();
    expect(await main(['check'], { root: good.root, log: l })).toBe(0);
    expect(l.warn).toHaveBeenCalledWith('Versión 1.0.0: package.json, CHANGELOG, version.json y el pie concuerdan');
    const bad = await repo({ footer: false });
    const lb = log();
    expect(await main(['check'], { root: bad.root, log: lb })).toBe(1);
    expect(lb.error).toHaveBeenCalledWith('el pie de dist/index.html no muestra v1.0.0');
  });

  it('notes: imprime la sección de la versión actual; falla si no existe', async () => {
    const { root } = await repo();
    const l = log();
    expect(await main(['notes'], { root, log: l })).toBe(0);
    expect(l.log).toHaveBeenCalledWith('### Nuevo\n\n- Todo.');
    const other = await repo({ version: '2.0.0' });
    expect(await main(['notes'], { root: other.root, log: log() })).toBe(1);
  });

  it('prepare: sube package.json, el lock y escribe el CHANGELOG', async () => {
    const { dir, root } = await repo();
    await writeFile(join(dir, 'prs.json'), JSON.stringify([{ number: 70, title: 'fix #69: algo', url: 'https://x/70' }]));
    const l = log();
    expect(await main(['prepare', 'prs.json'], { root, log: l, today: () => '2026-12-31' })).toBe(0);
    expect(l.warn).toHaveBeenCalledWith('1.0.0 → 1.0.1 (patch)');
    expect(JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')).version).toBe('1.0.1');
    const lock = JSON.parse(await readFile(join(dir, 'package-lock.json'), 'utf8'));
    expect([lock.version, lock.packages[''].version]).toEqual(['1.0.1', '1.0.1']);
    expect(await readFile(join(dir, 'CHANGELOG.md'), 'utf8')).toContain(
      '## [1.0.1] - 2026-12-31\n\n### Correcciones\n\n- fix #69: algo ([#70](https://x/70))',
    );
  });

  it('prepare sin PR que suban la versión no cambia nada; usa la fecha de hoy por defecto', async () => {
    const { dir, root } = await repo();
    await writeFile(join(dir, 'prs.json'), JSON.stringify([{ number: 1, title: 'docs: a', url: 'u' }]));
    const l = log();
    expect(await main(['prepare', 'prs.json'], { root, log: l })).toBe(0);
    expect(l.warn.mock.calls[0][0]).toContain('Ningún PR');
    expect(JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')).version).toBe('1.0.0');
    await writeFile(join(dir, 'prs2.json'), JSON.stringify([{ number: 2, title: 'feat: b', url: 'u' }]));
    expect(await main(['prepare', 'prs2.json'], { root, log: log() })).toBe(0);
    expect(await readFile(join(dir, 'CHANGELOG.md'), 'utf8')).toContain(`## [1.1.0] - ${new Date().toISOString().slice(0, 10)}`);
  });

  it('sin comando válido explica el uso', async () => {
    const { root } = await repo();
    const l = log();
    expect(await main(['otro'], { root, log: l })).toBe(2);
    expect(l.error.mock.calls[0][0]).toContain('Uso: node scripts/version.js');
  });
});

describe('scripts/version.js como comando', () => {
  it('lee los argumentos y fija el código de salida', async () => {
    const { fileURLToPath } = await import('node:url');
    const argv = process.argv;
    process.argv = [argv[0], fileURLToPath(new URL('../../scripts/version.js', import.meta.url)), 'title', 'fix: algo'];
    try {
      vi.resetModules();
      await import('../../scripts/version.js');
      expect(process.exitCode).toBe(0);
    } finally {
      process.argv = argv;
      process.exitCode = undefined;
    }
  });
});
