// Spec 06: the version shown in the footer. Vite replaces the __APP_*__ names at build time
// (vite.config.js → define), from package.json and the commit being built.
// Spec 11: every page shows the same footer (version · commit · date), and the version links to
// /versiones/. The data-version and data-commit attributes let `npm run version:check` compare
// each page of dist/ with version.json.
import { REPO_URL } from './legal.js';
import { VERSIONS_DIR, relative } from './routes.js';

export const VERSION = __APP_VERSION__;
export const COMMIT = __APP_COMMIT__;
export const BUILD_DATE = __APP_DATE__;

export const shortCommit = (commit) => (/^[0-9a-f]{7,}$/.test(commit) ? commit.slice(0, 7) : commit);
export const releaseUrl = (version) => `${REPO_URL}/releases/tag/v${version}`;
export const commitUrl = (commit) => `${REPO_URL}/commit/${commit}`;
/** "v1.0.0 · a1b2c3d" */
export const versionLabel = (version = VERSION, commit = COMMIT) => `v${version} · ${shortCommit(commit)}`;

/** The commit's day in Santiago time: "18 de diciembre de 2026". */
export const buildDay = (iso = BUILD_DATE) =>
  new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Santiago' });

/** The version line of a static page in folder `from`: version → /versiones/, commit → GitHub, date. */
export function versionFooter(from, { version = VERSION, commit = COMMIT, date = BUILD_DATE } = {}) {
  return `<span class="version-footer" data-testid="version-footer" data-version="${version}" data-commit="${commit}"><a href="${relative(from, VERSIONS_DIR)}" data-testid="version-link">v${version}</a> · <a href="${commitUrl(commit)}" target="_blank" rel="noopener noreferrer">${shortCommit(commit)}</a> · <time datetime="${date}">${buildDay(date)}</time></span>`;
}
