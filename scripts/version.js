// Spec 06: versions that agree everywhere. Used by CI, by the release workflow and by @versionador:
//   node scripts/version.js check            → package.json = CHANGELOG = dist/version.json = footer
//   node scripts/version.js title "<title>"  → is the PR title conventional? (check "Título del PR")
//   node scripts/version.js prepare prs.json → bump package.json + lock and write the CHANGELOG section
//   node scripts/version.js notes            → the CHANGELOG section of the current version (Release notes)
import { readFile, writeFile } from 'node:fs/promises';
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
];

/** A new CHANGELOG section from the merged PRs ({ number, title, url }), grouped by bump. */
export function buildSection(version, date, prs) {
  const lines = [`## [${version}] - ${date}`, ''];
  for (const [bump, heading] of GROUPS) {
    const items = prs.filter((pr) => parseTitle(pr.title).bump === bump);
    if (!items.length) continue;
    lines.push(`### ${heading}`, '', ...items.map((pr) => `- ${pr.title} ([#${pr.number}](${pr.url}))`), '');
  }
  return lines.join('\n');
}

export function insertSection(markdown, section) {
  const at = markdown.search(/^## \[/m);
  return at < 0 ? `${markdown.trimEnd()}\n\n${section}` : `${markdown.slice(0, at)}${section}\n${markdown.slice(at)}`;
}

/** Problems that make the versions disagree; empty when they all say the same. */
export function concordance({ pkg, changelog, versionJson, indexHtml }) {
  const v = pkg.version;
  const problems = [];
  if (changelogVersion(changelog) !== v) problems.push(`CHANGELOG.md empieza en ${changelogVersion(changelog)}, package.json dice ${v}`);
  if (versionJson.version !== v) problems.push(`dist/version.json dice ${versionJson.version}, package.json dice ${v}`);
  if (!indexHtml.includes(`v${v} · `)) problems.push(`el pie de dist/index.html no muestra v${v}`);
  return problems;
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
  if (command === 'check') {
    const problems = concordance({
      pkg,
      changelog,
      versionJson: JSON.parse(await read('dist/version.json', root)),
      indexHtml: await read('dist/index.html', root),
    });
    for (const p of problems) log.error(p);
    if (!problems.length) log.warn(`Versión ${pkg.version}: package.json, CHANGELOG, version.json y el pie concuerdan`);
    return problems.length ? 1 : 0;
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
    const bump = bumpFor(prs.map((pr) => pr.title));
    if (!bump) {
      log.warn('Ningún PR desde la última versión sube la versión (solo docs, test o chore).');
      return 0;
    }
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
  log.error('Uso: node scripts/version.js check | title "<título>" | prepare prs.json | notes');
  return 2;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main(process.argv.slice(2));
