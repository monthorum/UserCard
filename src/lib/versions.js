// "Versiones del portafolio" (spec 11): every version of CHANGELOG.md (the single source of the
// notes) with its date, its changes and its three commitment files in the GitHub Release. Static
// HTML written at build time, like the blog: marked runs only in prerender.
import { author, breadcrumb, headTags, longDate, renderMarkdown } from './blog.js';
import { REPO_URL } from './legal.js';
import { escapeHtml } from './privacy.js';
import { BLOG_DIR, PRIVACY_DIR, VERSIONS_DIR, absolute, fileOf, relative } from './routes.js';
import { SITE_URL } from './site.js';
import { BUILD_DATE, COMMIT, VERSION, buildDay, commitUrl, releaseUrl, shortCommit, versionFooter } from './version.js';

export const VERSIONS_URL = absolute(VERSIONS_DIR);
export const VERSIONS_PATH = fileOf(VERSIONS_DIR);
export const VERSIONS_TITLE = 'Versiones del portafolio: cambios, fechas y compromisos verificables';
export const VERSIONS_DESCRIPTION =
  'Cada versión publicada del portafolio de Manuel Mendoza Tapia, con su fecha, lo nuevo, las correcciones y tres archivos de compromiso para verificarla: SHA-256, SBOM CycloneDX y atestación SLSA firmada con Sigstore.';

/** The first version whose Release carries the Sigstore bundle as a file (spec 11). */
export const BUNDLE_SINCE = '1.1.0';

/** The three commitment files of a Release and the standard each one follows. */
export const COMMITMENTS = [
  {
    file: 'SHA256SUMS',
    name: 'Sumas SHA-256',
    standard: 'SHA-256 (FIPS 180-4)',
    what: 'El hash de cada archivo publicado, de version.json y de sitio.zip. Si cambia un solo byte, el hash no coincide.',
  },
  {
    file: 'sbom.cdx.json',
    name: 'SBOM',
    standard: 'CycloneDX (ECMA-424)',
    what: 'El inventario de dependencias del sitio, con la versión del portafolio en metadata.component.version.',
  },
  {
    file: 'atestacion.sigstore.json',
    name: 'Atestación de procedencia',
    standard: 'SLSA v1 en in-toto, firmada con Sigstore',
    what: 'Quién construyó el sitio, con qué workflow y desde qué commit. Firma los SHA-256 de sitio.zip, SHA256SUMS y el SBOM, y queda en el registro público Rekor.',
  },
];

const semver = (v) => v.split('.').map(Number);
/** a >= b in SemVer (x.y.z only). */
export function semverAtLeast(a, b) {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return true;
}

export const anchorOf = (version) => `v${version.replaceAll('.', '-')}`;

/** The versions of a Keep a Changelog file, newest first: { version, date, body }. */
export function parseChangelog(markdown) {
  const heads = [...markdown.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})[ \t]*$/gm)];
  return heads.map((m, i) => ({
    version: m[1],
    date: m[2],
    body: markdown.slice(m.index + m[0].length, i + 1 < heads.length ? heads[i + 1].index : undefined).trim(),
  }));
}

/** Where each commitment of a version lives. Before BUNDLE_SINCE the signature is only listed on GitHub. */
export function commitmentLinks(version) {
  const download = (file) => `${REPO_URL}/releases/download/v${version}/${file}`;
  return COMMITMENTS.map((c) =>
    c.file === 'atestacion.sigstore.json' && !semverAtLeast(version, BUNDLE_SINCE)
      ? { ...c, href: `${REPO_URL}/attestations`, note: 'en GitHub (esta versión no adjunta el archivo)' }
      : { ...c, href: download(c.file), note: c.file },
  );
}

function versionSection(entry, current) {
  const id = anchorOf(entry.version);
  const body = renderMarkdown(entry.body).replaceAll(' id="', ` id="${id}-`);
  const published = current
    ? `<p class="muted" data-testid="version-actual">Versión publicada ahora: commit <a href="${commitUrl(COMMIT)}" target="_blank" rel="noopener noreferrer">${shortCommit(COMMIT)}</a> del <time datetime="${BUILD_DATE}">${buildDay()}</time> · <a href="${relative(VERSIONS_DIR, '')}version.json">version.json</a></p>`
    : '';
  const links = commitmentLinks(entry.version)
    .map(
      (c) =>
        `<li><a href="${escapeHtml(c.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.name)}</a> <span class="muted">· ${escapeHtml(c.standard)} · ${escapeHtml(c.note)}</span></li>`,
    )
    .join('');
  return `<section class="card version" id="${id}" data-testid="version" data-version="${entry.version}">
<h2>v${entry.version}${current ? ' <span class="tag">actual</span>' : ''}</h2>
<p class="muted"><time datetime="${entry.date}">${longDate(entry.date)}</time> · <a href="${releaseUrl(entry.version)}" target="_blank" rel="noopener noreferrer">Release y etiqueta v${entry.version}</a></p>
${published}${body}
<h3 id="${id}-compromisos">Compromisos de esta versión</h3>
<ul class="laws">${links}</ul>
</section>`;
}

export function buildVersionsJsonLd(profile, entries) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': VERSIONS_URL,
        url: VERSIONS_URL,
        name: VERSIONS_TITLE,
        description: VERSIONS_DESCRIPTION,
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${SITE_URL}#sitio` },
        author: author(profile),
        dateModified: entries[0].date,
        mainEntity: {
          '@type': 'ItemList',
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: entries.length,
          itemListElement: entries.map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'CreativeWork',
              name: `v${e.version}`,
              version: e.version,
              datePublished: e.date,
              url: `${VERSIONS_URL}#${anchorOf(e.version)}`,
            },
          })),
        },
      },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Versiones', VERSIONS_URL],
      ]),
    ],
  };
}

export function buildVersionsHtml(profile, entries) {
  return `<main class="content legal versions-page" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(VERSIONS_DIR, '')}">← Volver al portafolio</a></nav>
<header>
<h1>Versiones del portafolio</h1>
<p class="lead">Cada despliegue a producción tiene un número de versión nuevo (SemVer), su fecha, lo que cambió y tres archivos de compromiso para verificar que lo publicado es exactamente lo que se construyó.</p>
<p class="muted">Por ${escapeHtml(profile.name)} · ${entries.length} ${entries.length === 1 ? 'versión' : 'versiones'} · fuente: <a href="${REPO_URL}/blob/main/CHANGELOG.md" target="_blank" rel="noopener noreferrer">CHANGELOG.md</a></p>
</header>
${entries.map((e) => versionSection(e, e.version === VERSION)).join('\n')}
<section id="como-verificar"><h2>Cómo verificar una versión</h2>
<p>Los tres archivos se refieren a la misma versión: antes de firmar, el workflow comprueba que la etiqueta, <code>package.json</code>, <code>version.json</code>, el SBOM y <code>SHA256SUMS</code> digan lo mismo. Si no coinciden, no se publica el Release.</p>
<ol>
${COMMITMENTS.map((c) => `<li><strong>${escapeHtml(c.name)}</strong> (${escapeHtml(c.standard)}): ${escapeHtml(c.what)}</li>`).join('\n')}
</ol>
<pre><code># 1. Bajar el Release (cambia la versión)
gh release download v${VERSION} -R monthorum/UserCard
# 2. La firma: quién lo construyó y desde qué commit
gh attestation verify sitio.zip -R monthorum/UserCard --bundle atestacion.sigstore.json
# 3. Los hashes de cada archivo
unzip -q sitio.zip -d sitio &amp;&amp; cd sitio &amp;&amp; sha256sum -c ../SHA256SUMS --ignore-missing
# 4. La versión del SBOM
jq -r .metadata.component.version ../sbom.cdx.json</code></pre>
<p class="muted">Un hash o una firma no cifran el contenido: lo comprometen. Cualquiera puede leer los archivos y comprobar que no cambiaron.</p>
</section>
<footer class="muted"><a href="${relative(VERSIONS_DIR, PRIVACY_DIR)}">Privacidad y términos</a> · <a href="${relative(VERSIONS_DIR, BLOG_DIR)}">Blog</a> · ${versionFooter(VERSIONS_DIR)}</footer>
</main>`;
}

/** Everything prerender needs to write versiones/index.html. */
export function buildVersionsPage(profile, changelog) {
  const entries = parseChangelog(changelog);
  return {
    title: `Versiones · ${profile.name}`,
    head: headTags({
      url: VERSIONS_URL,
      title: VERSIONS_TITLE,
      description: VERSIONS_DESCRIPTION,
      type: 'website',
      jsonLd: buildVersionsJsonLd(profile, entries),
    }),
    html: buildVersionsHtml(profile, entries),
  };
}
