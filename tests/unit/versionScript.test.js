import { describe, expect, it, vi } from 'vitest';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ROOT,
  buildSection,
  bumpFor,
  bumpProblems,
  changelogSection,
  changelogVersion,
  concordance,
  htmlPages,
  insertSection,
  isRedirect,
  main,
  nextVersion,
  parseTitle,
  releaseProblems,
  semverGreater,
  sha256,
  sumOf,
} from '../../scripts/version.js';

const CHANGELOG = '# Changelog\n\nIntro.\n\n## [1.0.0] - 2026-12-16\n\n### Nuevo\n\n- Todo.\n';
const log = () => ({ log: vi.fn(), warn: vi.fn(), error: vi.fn() });

const COMMIT = 'abc1234abc1234abc1234abc1234abc1234abc12';
const pie = (version, commit = COMMIT) => `<footer><span data-version="${version}" data-commit="${commit}">v${version}</span></footer>`;

async function repo({ version = '1.0.0', changelog = CHANGELOG, footer = true, blogFooter = true } = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'ver-'));
  await mkdir(join(dir, 'dist', 'blog', 'a'), { recursive: true });
  await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'x', version }));
  await writeFile(join(dir, 'package-lock.json'), JSON.stringify({ name: 'x', version, packages: { '': { version } } }));
  await writeFile(join(dir, 'CHANGELOG.md'), changelog);
  await writeFile(join(dir, 'dist', 'version.json'), JSON.stringify({ version, commit: COMMIT }));
  await writeFile(join(dir, 'dist', 'index.html'), footer ? pie(version) : '<footer></footer>');
  await writeFile(join(dir, 'dist', 'blog', 'a', 'index.html'), blogFooter ? pie(version) : '<footer>v0</footer>');
  await writeFile(join(dir, 'dist', 'blog', 'a.html'), '<meta http-equiv="refresh" content="0; url=./a/" />');
  await writeFile(join(dir, 'dist', 'robots.txt'), 'x');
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
        '### Mantenimiento',
        '',
        '- docs: guía ([#62](https://x/62))',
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
  it('sin problemas cuando todo dice lo mismo; cada diferencia se explica, página por página (spec 11)', () => {
    const versionJson = { version: '1.0.0', commit: COMMIT };
    const pages = [
      { name: 'index.html', html: pie('1.0.0') },
      { name: 'blog/a/index.html', html: pie('1.0.0') },
      { name: 'blog/a.html', html: '<meta http-equiv="refresh" content="0; url=./a/" />' },
    ];
    const ok = { pkg: { version: '1.0.0' }, changelog: CHANGELOG, versionJson, pages };
    expect(concordance(ok)).toEqual([]);
    expect(concordance({ ...ok, pkg: { version: '1.1.0' } })).toEqual([
      'CHANGELOG.md empieza en 1.0.0, package.json dice 1.1.0',
      'dist/version.json dice 1.0.0, package.json dice 1.1.0',
      `el pie de dist/index.html no muestra v1.1.0 · ${COMMIT}`,
      `el pie de dist/blog/a/index.html no muestra v1.1.0 · ${COMMIT}`,
    ]);
    expect(concordance({ ...ok, pages: [{ name: 'blog/a/index.html', html: pie('1.0.0', 'otro') }] })).toEqual([
      `el pie de dist/blog/a/index.html no muestra v1.0.0 · ${COMMIT}`,
      'no se encontró dist/index.html',
    ]);
    expect(isRedirect('<meta http-equiv="refresh" content="0">')).toBe(true);
    expect(isRedirect(pie('1.0.0'))).toBe(false);
  });

  it('semverGreater compara x.y.z', () => {
    expect(semverGreater('1.0.1', '1.0.0')).toBe(true);
    expect(semverGreater('1.10.0', '1.9.9')).toBe(true);
    expect(semverGreater('2.0.0', '1.99.99')).toBe(true);
    expect(semverGreater('1.0.0', '1.0.0')).toBe(false);
    expect(semverGreater('1.0.0', '1.0.1')).toBe(false);
  });

  it('bumpProblems: cada despliegue trae una versión mayor que main, con su sección y sin etiqueta (spec 11)', () => {
    const changelog = '# Changelog\n\n## [1.1.0] - 2026-12-18\n\n- x\n\n## [1.0.0] - 2026-12-17\n';
    expect(bumpProblems({ pkg: { version: '1.1.0' }, changelog, baseVersion: '1.0.0', tags: ['v1.0.0'] })).toEqual([]);
    expect(bumpProblems({ pkg: { version: '1.0.0' }, changelog: CHANGELOG, baseVersion: '1.0.0', tags: ['v1.0.0'] })).toEqual([
      'package.json dice 1.0.0 y main ya publicó 1.0.0: cada despliegue necesita una versión nueva',
      'la etiqueta v1.0.0 ya existe',
    ]);
    expect(bumpProblems({ pkg: { version: '1.2.0' }, changelog, baseVersion: '1.0.0' })).toEqual([
      'CHANGELOG.md no empieza con la sección "## [1.2.0] - AAAA-MM-DD"',
    ]);
    expect(
      bumpProblems({ pkg: { version: '1.0.0' }, changelog: '## [1.1.0] - 2026-12-18\n## [1.0.0] - 2026-12-17', baseVersion: '0.9.0' }),
    ).toEqual(['CHANGELOG.md no empieza con la sección "## [1.0.0] - AAAA-MM-DD"']);
  });

  it('releaseProblems: la etiqueta, version.json, el SBOM y SHA256SUMS hablan de la misma versión (spec 11)', () => {
    const versionJsonText = JSON.stringify({ version: '1.1.0', commit: COMMIT });
    const zip = 'zip';
    const sums = `${sha256('a')}  ./index.html\n${sha256(versionJsonText)}  ./version.json\n${sha256(zip)}  sitio.zip\n`;
    const ok = {
      pkg: { version: '1.1.0' },
      tag: 'v1.1.0',
      sha: COMMIT,
      versionJson: JSON.parse(versionJsonText),
      versionJsonHash: sha256(versionJsonText),
      sbom: { metadata: { component: { version: '1.1.0' } } },
      sums,
      zipHash: sha256(zip),
    };
    expect(releaseProblems(ok)).toEqual([]);
    expect(
      releaseProblems({
        ...ok,
        tag: 'v1.0.0',
        sha: 'otro',
        versionJson: { version: '1.0.9', commit: COMMIT },
        sbom: {},
        sums: '',
        zipHash: sha256('y'),
      }),
    ).toEqual([
      'la etiqueta v1.0.0 no es v1.1.0',
      'version.json dice 1.0.9, package.json dice 1.1.0',
      `version.json dice el commit ${COMMIT}, se publicó otro`,
      'el SBOM dice la versión undefined, package.json dice 1.1.0',
      'SHA256SUMS no tiene el hash correcto de version.json',
      'SHA256SUMS no tiene el hash correcto de sitio.zip',
    ]);
    expect(sumOf(sums, 'version.json')).toBe(sha256(versionJsonText));
    expect(sumOf(sums, 'sitio.zip')).toBe(sha256(zip));
    expect(sumOf(sums, 'versionXjson')).toBeNull();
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
    expect(l.warn).toHaveBeenCalledWith('Versión 1.0.0: package.json, CHANGELOG, version.json y el pie de 3 páginas concuerdan');
    expect((await htmlPages(new URL('dist/', good.root))).map((p) => p.name)).toEqual(['blog/a/index.html', 'blog/a.html', 'index.html']);
    const bad = await repo({ blogFooter: false });
    const lb = log();
    expect(await main(['check'], { root: bad.root, log: lb })).toBe(1);
    expect(lb.error).toHaveBeenCalledWith(`el pie de dist/blog/a/index.html no muestra v1.0.0 · ${COMMIT}`);
  });

  it('bumped: 0 con una versión nueva; 1 con cada problema y qué hacer', async () => {
    const { root } = await repo({ version: '1.1.0', changelog: '## [1.1.0] - 2026-12-18\n' });
    const l = log();
    expect(await main(['bumped', '1.0.0', 'v1.0.0'], { root, log: l })).toBe(0);
    expect(l.warn).toHaveBeenCalledWith('Versión nueva: 1.0.0 → 1.1.0');
    const same = await repo();
    const ls = log();
    expect(await main(['bumped', '1.0.0', 'v1.0.0'], { root: same.root, log: ls })).toBe(1);
    expect(ls.error.mock.calls.at(-1)[0]).toContain('@versionador');
  });

  it('release-check: 0 cuando los compromisos concuerdan; 1 si no', async () => {
    const { dir, root } = await repo({ version: '1.1.0', changelog: '## [1.1.0] - 2026-12-18\n' });
    const versionJsonText = await readFile(join(dir, 'dist', 'version.json'), 'utf8');
    await writeFile(join(dir, 'sitio.zip'), 'zip');
    await writeFile(join(dir, 'sbom.cdx.json'), JSON.stringify({ metadata: { component: { version: '1.1.0' } } }));
    await writeFile(join(dir, 'SHA256SUMS'), `${sha256(versionJsonText)}  ./version.json\n${sha256('zip')}  sitio.zip\n`);
    const l = log();
    expect(await main(['release-check', 'v1.1.0', COMMIT], { root, log: l })).toBe(0);
    expect(l.warn.mock.calls[0][0]).toContain('v1.1.0: etiqueta, package.json, version.json, SBOM y SHA256SUMS concuerdan');
    expect(await main(['release-check', 'v1.1.0', 'otro'], { root, log: log() })).toBe(1);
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

  it('spec 11: sin PR que suban la versión igual sube PATCH (cada despliegue es una versión); usa la fecha de hoy por defecto', async () => {
    const { dir, root } = await repo();
    await writeFile(
      join(dir, 'prs.json'),
      JSON.stringify([
        { number: 1, title: 'docs: a', url: 'u1' },
        { number: 2, title: 'Publicar: x (qa → main)', url: 'u2' },
      ]),
    );
    const l = log();
    expect(await main(['prepare', 'prs.json'], { root, log: l })).toBe(0);
    expect(l.warn).toHaveBeenCalledWith('1.0.0 → 1.0.1 (patch)');
    expect(JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')).version).toBe('1.0.1');
    const md = await readFile(join(dir, 'CHANGELOG.md'), 'utf8');
    expect(md).toContain(`## [1.0.1] - ${new Date().toISOString().slice(0, 10)}\n\n### Mantenimiento\n\n- docs: a ([#1](u1))`);
    expect(md).not.toContain('Publicar: x');
    await writeFile(join(dir, 'prs2.json'), JSON.stringify([{ number: 3, title: 'feat: b', url: 'u' }]));
    expect(await main(['prepare', 'prs2.json'], { root, log: log() })).toBe(0);
    expect(await readFile(join(dir, 'CHANGELOG.md'), 'utf8')).toContain('## [1.1.0]');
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
