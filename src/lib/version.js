// Spec 06: the version shown in the footer. Vite replaces the __APP_*__ names at build time
// (vite.config.js → define), from package.json and the commit being built.
import { REPO_URL } from './legal.js';

export const VERSION = __APP_VERSION__;
export const COMMIT = __APP_COMMIT__;
export const BUILD_DATE = __APP_DATE__;

export const shortCommit = (commit) => (/^[0-9a-f]{7,}$/.test(commit) ? commit.slice(0, 7) : commit);
export const releaseUrl = (version) => `${REPO_URL}/releases/tag/v${version}`;
/** "v1.0.0 · a1b2c3d" */
export const versionLabel = (version = VERSION, commit = COMMIT) => `v${version} · ${shortCommit(commit)}`;
