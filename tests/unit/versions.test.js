import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import changelog from '../../CHANGELOG.md?raw';
import { COMMIT, VERSION, shortCommit } from '../../src/lib/version.js';
import {
  BUNDLE_SINCE,
  COMMITMENTS,
  VERSIONS_PATH,
  VERSIONS_URL,
  anchorOf,
  buildVersionsJsonLd,
  buildVersionsPage,
  commitmentLinks,
  parseChangelog,
  semverAtLeast,
} from '../../src/lib/versions.js';

const MD = `# Changelog

Intro.

## [${VERSION}] - 2026-12-18

### Nuevo

- Página de **versiones** ([#70](https://github.com/monthorum/UserCard/pull/70)).

### Correcciones

- Pie igual en todas las páginas.

## [0.9.0] - 2026-01-01

- Viejo <script>alert(1)</script>.
`;

describe('página de versiones (spec 11)', () => {
  it('lee cada versión del CHANGELOG, de la más nueva a la más antigua, con su fecha y su cuerpo', () => {
    const entries = parseChangelog(MD);
    expect(entries.map((e) => [e.version, e.date])).toEqual([
      [VERSION, '2026-12-18'],
      ['0.9.0', '2026-01-01'],
    ]);
    expect(entries[0].body.startsWith('### Nuevo')).toBe(true);
    expect(entries[1].body).toBe('- Viejo <script>alert(1)</script>.');
    expect(parseChangelog('# vacío')).toEqual([]);
  });

  it('el CHANGELOG real se lee entero y empieza en la versión de package.json', () => {
    const entries = parseChangelog(changelog);
    expect(entries[0].version).toBe(VERSION);
    expect(entries.length).toBeGreaterThanOrEqual(1);
  });

  it('tres compromisos por versión; antes de BUNDLE_SINCE la atestación solo está listada en GitHub', () => {
    expect(COMMITMENTS.map((c) => c.file)).toEqual(['SHA256SUMS', 'sbom.cdx.json', 'atestacion.sigstore.json']);
    expect(BUNDLE_SINCE).toBe('1.1.0');
    expect(commitmentLinks('1.1.0').map((c) => c.href)).toEqual([
      'https://github.com/monthorum/UserCard/releases/download/v1.1.0/SHA256SUMS',
      'https://github.com/monthorum/UserCard/releases/download/v1.1.0/sbom.cdx.json',
      'https://github.com/monthorum/UserCard/releases/download/v1.1.0/atestacion.sigstore.json',
    ]);
    const old = commitmentLinks('1.0.0');
    expect(old[2]).toMatchObject({
      href: 'https://github.com/monthorum/UserCard/attestations',
      note: 'en GitHub (esta versión no adjunta el archivo)',
    });
    expect(old[0].href).toBe('https://github.com/monthorum/UserCard/releases/download/v1.0.0/SHA256SUMS');
    expect([semverAtLeast('1.1.0', '1.1.0'), semverAtLeast('1.0.9', '1.1.0'), semverAtLeast('2.0.0', '1.9.9')]).toEqual([
      true,
      false,
      true,
    ]);
    expect(anchorOf('1.10.2')).toBe('v1-10-2');
  });

  it('cada versión muestra fecha, cambios, Release y sus compromisos; la actual, el commit publicado', () => {
    const page = buildVersionsPage(profile, MD);
    expect(VERSIONS_PATH).toBe('versiones/index.html');
    expect(page.html.match(/data-testid="version"/g)).toHaveLength(2);
    expect(page.html).toContain(`<section class="card version" id="${anchorOf(VERSION)}" data-testid="version" data-version="${VERSION}">`);
    expect(page.html).toContain(`<h2>v${VERSION} <span class="tag">actual</span></h2>`);
    expect(page.html).toContain('<h2>v0.9.0</h2>');
    expect(page.html).toContain('<time datetime="2026-12-18">18 de diciembre de 2026</time>');
    expect(page.html).toContain(`<h3 id="${anchorOf(VERSION)}-nuevo">Nuevo</h3>`);
    expect(page.html).toContain('<strong>versiones</strong>');
    expect(page.html).toContain('href="https://github.com/monthorum/UserCard/pull/70" target="_blank" rel="noopener noreferrer"');
    expect(page.html).toContain('&lt;script&gt;');
    expect(page.html).not.toContain('<script>');
    expect(page.html.match(/data-testid="version-actual"/g)).toHaveLength(1);
    expect(page.html).toContain(`>${shortCommit(COMMIT)}</a> del <time`);
    expect(page.html).toContain('<a href="../version.json">version.json</a>');
    expect(page.html.match(/Compromisos de esta versión/g)).toHaveLength(2);
    expect(page.html).toContain(`gh attestation verify sitio.zip -R monthorum/UserCard --bundle atestacion.sigstore.json`);
    expect(page.html).toContain(`gh release download v${VERSION} -R monthorum/UserCard`);
    expect(page.html).toContain('jq -r .metadata.component.version');
    expect(page.html).toContain(`data-version="${VERSION}" data-commit="${COMMIT}"`);
    expect(page.html).toContain('2 versiones');
    expect(buildVersionsPage(profile, MD.split('## [0.9.0]')[0]).html).toContain('1 versión ·');
  });

  it('SEO: canonical, indexable y JSON-LD CollectionPage con cada versión', () => {
    const page = buildVersionsPage(profile, MD);
    expect(page.title).toBe(`Versiones · ${profile.name}`);
    expect(page.head).toContain(`<link rel="canonical" href="${VERSIONS_URL}" />`);
    expect(VERSIONS_URL).toBe('https://monthorum.github.io/UserCard/versiones/');
    expect(page.head).toContain('<meta name="robots" content="index, follow, max-image-preview:large" />');
    const graph = buildVersionsJsonLd(profile, parseChangelog(MD))['@graph'];
    expect(graph.map((n) => n['@type'])).toEqual(['CollectionPage', 'BreadcrumbList']);
    expect(graph[0]).toMatchObject({ dateModified: '2026-12-18', inLanguage: 'es-CL' });
    expect(graph[0].mainEntity.itemListElement[1].item).toEqual({
      '@type': 'CreativeWork',
      name: 'v0.9.0',
      version: '0.9.0',
      datePublished: '2026-01-01',
      url: `${VERSIONS_URL}#v0-9-0`,
    });
  });
});
