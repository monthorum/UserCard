// Spec 06: version, commit and date of the build, injected by vite.config.js (define) and written to
// dist/version.json by scripts/integrity.js. package.json "version" is the single source of truth.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (args, run) => {
  try {
    return run('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};

/**
 * The commit comes from GITHUB_SHA in Actions, else from git; the date is the commit's (not the build
 * time), so building the same commit twice gives the same version.json.
 */
export function buildInfo({ env = process.env, run = execFileSync, pkgUrl = new URL('../package.json', import.meta.url) } = {}) {
  const { version } = JSON.parse(readFileSync(pkgUrl, 'utf8'));
  const commit = env.GITHUB_SHA || git(['rev-parse', 'HEAD'], run) || 'local';
  const fecha = git(['log', '-1', '--format=%cI', commit], run) || new Date(0).toISOString();
  return { version, commit, fecha };
}
