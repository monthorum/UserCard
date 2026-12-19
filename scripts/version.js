// Spec 06: versions that agree everywhere. Used by CI, by the release workflow and by @versionador:
//   node scripts/version.js check            → package.json = CHANGELOG = dist/version.json = the footer of every page
//   node scripts/version.js bumped <main> [tags…] → a qa → main PR brings a new version (spec 11, check "Origen qa")
//   node scripts/version.js release-check <tag> <sha> → the three commitments agree before signing (spec 11)
//   node scripts/version.js title "<title>"  → is the PR title conventional? (check "Título del PR")
//   node scripts/version.js prepare prs.json → bump package.json + lock and write the CHANGELOG section
//   node scripts/version.js notes            → the CHANGELOG section of the current version (Release notes)
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const ROOT = new URL('../', import.meta.url);
const TYPES = ['feat', 'fix', 'docs', 'test', 'chore', 'refactor', 'perf', 'ci', 'build', 'style'];
const CONVENTIONAL = new RegExp(`^(${TYPES.join('|')})(\\([^)]+\\))?(!)?: \\S`);

/**
 * What a PR title means for the version: { ok, bump } with bump 'major' | 'minor' | 'patch' | null.
 * Accepted: "type(scope)!: …", "Spec NN: …" (feat), "fix #NN: …" (fix), "Publicar: …" (qa → main).
 */
export function parseTitle(title) {
  const text = String(title).trim();
  if (/^Publicar: \S/.test(text) || /^chore\(release\): v\d+\.\d+\.\d+$/.test(text)) return { ok: true, bump: null };
  if (/^Spec \d{2}( \(Borrador\))?: \S/.test(text)) return { ok: true, bump: /\(Borrador\)/.test(text) ? null : 'minor' };
  if (/^fix #\d+: \S/.test(text)) return { ok: true, bump: 'patch' };
  const match = text.match(CONVENTIONAL);
  if (!match) return { ok: false, bump: null };
  if (match[3] || /BREAKING CHANGE/.test(text)) return { ok: true, bump: 'major' };
  return { ok: true, bump: match[1] === 'feat' ? 'minor' : match[1] === 'fix' ? 'patch' : null };
}

const ORDER = [null, 'patch', 'minor', 'major'];
/** The biggest bump among the PR titles, or null when none publishes a version. */
export const bumpFor = (titles) =>
  titles.map((t) => parseTitle(t).bump).reduce((a, b) => (ORDER.indexOf(b) > ORDER.indexOf(a) ? b : a), null);

export function nextVersion(version, bump) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/** The first "## [x.y.z]" of the CHANGELOG, or null. */
export const changelogVersion = (markdown) => markdown.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1] ?? null;

/** The body of the "## [version]" section (for the Release notes). */
export function changelogSection(markdown, version) {
  const start = markdown.indexOf(`## [${version}]`);
  if (start < 0) return null;
  const rest = markdown.slice(start).split('\n').slice(1).join('\n');
  const end = rest.search(/^## \[/m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

const GROUPS = [
  ['major', 'Cambios incompatibles'],
  ['minor', 'Nuevo'],
  ['patch', 'Correcciones'],
  [null, 'Mantenimiento'],
];
/** PRs that only move versions around (qa → main, the version PR) are not changes of their own. */
const isReleasePr = (title) => /^(Publicar: |chore\(release\): )/.test(title);

/** A new CHANGELOG section from the merged PRs ({ number, title, url }), grouped by bump. */
export function buildSection(version, date, prs) {
  const lines = [`## [${version}] - ${date}`, ''];
  for (const [bump, heading] of GROUPS) {
    const items = prs.filter((pr) => parseTitle(pr.title).bump === bump && !isReleasePr(pr.title));
    if (!items.length) continue;
    lines.push(`### ${heading}`, '', ...items.map((pr) => `- ${pr.title} ([#${pr.number}](${pr.url}))`), '');
  }
  return lines.join('\n');
}

export function insertSection(markdown, section) {
  const at = markdown.search(/^## \[/m);
  return at < 0 ? `${markdown.trimEnd()}\n\n${section}` : `${markdown.slice(0, at)}${section}\n${markdown.slice(at)}`;
}

/** a > b in SemVer (x.y.z only). */
export function semverGreater(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

/** A redirect page of spec 10: it has no footer of its own. */
export const isRedirect = (html) => /<meta http-equiv="refresh"/.test(html);

/**
 * Problems that make the versions disagree; empty when they all say the same. `pages` are the HTML
 * pages of dist/ ({ name, html }): each one (but the redirects) must show the version and the commit
 * of version.json in its footer (spec 11).
 */
export function concordance({ pkg, changelog, versionJson, pages }) {
  const v = pkg.version;
  const problems = [];
  if (changelogVersion(changelog) !== v) problems.push(`CHANGELOG.md empieza en ${changelogVersion(changelog)}, package.json dice ${v}`);
  if (versionJson.version !== v) problems.push(`dist/version.json dice ${versionJson.version}, package.json dice ${v}`);
  const footer = `data-version="${v}" data-commit="${versionJson.commit}"`;
  for (const { name, html } of pages) {
    if (!isRedirect(html) && !html.includes(footer)) problems.push(`el pie de dist/${name} no muestra v${v} · ${versionJson.commit}`);
  }
  if (!pages.some((p) => p.name === 'index.html')) problems.push('no se encontró dist/index.html');
  return problems;
}

/** Spec 11: a qa → main PR must bring a version greater than main's, with its CHANGELOG section and no tag yet. */
export function bumpProblems({ pkg, changelog, baseVersion, tags = [] }) {
  const v = pkg.version;
  const problems = [];
  if (!semverGreater(v, baseVersion))
    problems.push(`package.json dice ${v} y main ya publicó ${baseVersion}: cada despliegue necesita una versión nueva`);
  if (!new RegExp(`^## \\[${v.replaceAll('.', '\\.')}\\] - \\d{4}-\\d{2}-\\d{2}`, 'm').test(changelog) || changelogVersion(changelog) !== v)
    problems.push(`CHANGELOG.md no empieza con la sección "## [${v}] - AAAA-MM-DD"`);
  if (tags.includes(`v${v}`)) problems.push(`la etiqueta v${v} ya existe`);
  return problems;
}

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** The hash SHA256SUMS lists for a file, or null. */
export const sumOf = (sums, file) => sums.match(new RegExp(`^([0-9a-f]{64})  (?:\\./)?${file.replaceAll('.', '\\.')}$`, 'm'))?.[1] ?? null;

/**
 * Spec 11: before signing, the three commitments (SHA256SUMS, the CycloneDX SBOM and what the Sigstore
 * attestation will cover) must talk about the same version and commit as the tag and version.json.
 */
export function releaseProblems({ pkg, tag, sha, versionJson, versionJsonHash, sbom, sums, zipHash }) {
  const v = pkg.version;
  const problems = [];
  if (tag !== `v${v}`) problems.push(`la etiqueta ${tag} no es v${v}`);
  if (versionJson.version !== v) problems.push(`version.json dice ${versionJson.version}, package.json dice ${v}`);
  if (versionJson.commit !== sha) problems.push(`version.json dice el commit ${versionJson.commit}, se publicó ${sha}`);
  const sbomVersion = sbom?.metadata?.component?.version;
  if (sbomVersion !== v) problems.push(`el SBOM dice la versión ${sbomVersion}, package.json dice ${v}`);
  if (sumOf(sums, 'version.json') !== versionJsonHash) problems.push('SHA256SUMS no tiene el hash correcto de version.json');
  if (sumOf(sums, 'sitio.zip') !== zipHash) problems.push('SHA256SUMS no tiene el hash correcto de sitio.zip');
  return problems;
}

/** Every .html under a folder, relative to it, sorted. */
export async function htmlPages(dir, prefix = '') {
  const pages = [];
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) pages.push(...(await htmlPages(new URL(`${entry.name}/`, dir), `${name}/`)));
    else if (entry.name.endsWith('.html')) pages.push({ name, html: await readFile(new URL(entry.name, dir), 'utf8') });
  }
  return pages;
}

const read = (path, root) => readFile(new URL(path, root), 'utf8');

export async function main(argv, { root = ROOT, log = console, today = () => new Date().toISOString().slice(0, 10) } = {}) {
  const [command, arg] = argv;
  if (command === 'title') {
    const { ok } = parseTitle(arg ?? '');
    if (!ok) log.error(`Título no convencional: "${arg}". Usa "feat: …", "fix: …", "Spec NN: …" o "fix #NN: …".`);
    return ok ? 0 : 1;
  }
  const pkg = JSON.parse(await read('package.json', root));
  const changelog = await read('CHANGELOG.md', root);
  const report = (problems, ok) => {
    for (const p of problems) log.error(p);
    if (!problems.length) log.warn(ok);
    return problems.length ? 1 : 0;
  };
  if (command === 'check') {
    const pages = await htmlPages(new URL('dist/', root));
    const problems = concordance({ pkg, changelog, versionJson: JSON.parse(await read('dist/version.json', root)), pages });
    return report(problems, `Versión ${pkg.version}: package.json, CHANGELOG, version.json y el pie de ${pages.length} páginas concuerdan`);
  }
  if (command === 'bumped') {
    const [, baseVersion, ...tags] = argv;
    const problems = bumpProblems({ pkg, changelog, baseVersion, tags });
    if (problems.length) problems.push('Prepara la versión con @versionador (npm run version:prepare) en un PR a qa antes de publicar.');
    return report(problems, `Versión nueva: ${baseVersion} → ${pkg.version}`);
  }
  if (command === 'release-check') {
    const [, tag, sha] = argv;
    const versionJsonText = await read('dist/version.json', root);
    const problems = releaseProblems({
      pkg,
      tag,
      sha,
      versionJson: JSON.parse(versionJsonText),
      versionJsonHash: sha256(versionJsonText),
      sbom: JSON.parse(await read('sbom.cdx.json', root)),
      sums: await read('SHA256SUMS', root),
      zipHash: sha256(await readFile(new URL('sitio.zip', root))),
    });
    return report(problems, `${tag}: etiqueta, package.json, version.json, SBOM y SHA256SUMS concuerdan (${sha})`);
  }
  if (command === 'notes') {
    const section = changelogSection(changelog, pkg.version);
    if (!section) {
      log.error(`CHANGELOG.md no tiene la sección ${pkg.version}`);
      return 1;
    }
    log.log(section);
    return 0;
  }
  if (command === 'prepare') {
    const prs = JSON.parse(await read(arg, root));
    // Spec 11: every deploy brings a new version, so docs, test or chore alone still make a PATCH.
    const bump = bumpFor(prs.map((pr) => pr.title)) ?? 'patch';
    const version = nextVersion(pkg.version, bump);
    await writeFile(new URL('CHANGELOG.md', root), insertSection(changelog, buildSection(version, today(), prs)));
    await writeFile(new URL('package.json', root), `${JSON.stringify({ ...pkg, version }, null, 2)}\n`);
    const lock = JSON.parse(await read('package-lock.json', root));
    lock.version = version;
    lock.packages[''].version = version;
    await writeFile(new URL('package-lock.json', root), `${JSON.stringify(lock, null, 2)}\n`);
    log.warn(`${pkg.version} → ${version} (${bump})`);
    return 0;
  }
  log.error(
    'Uso: node scripts/version.js check | bumped <versión de main> [etiquetas…] | release-check <etiqueta> <sha> | title "<título>" | prepare prs.json | notes',
  );
  return 2;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main(process.argv.slice(2));
