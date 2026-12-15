// Runs before every build (npm "prebuild"): a wrong edit to profile.json stops the build
// with a readable message instead of publishing a broken page.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { validateProfile } from '../src/lib/validateProfile.js';

export const PROFILE_FILE = new URL('../src/data/profile.json', import.meta.url);

/** Returns { ok, message } so it can be tested without exiting the process. */
export async function checkProfileFile(file = PROFILE_FILE) {
  let profile;
  try {
    profile = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    return { ok: false, message: `profile.json no es JSON válido: ${error.message}` };
  }
  const errors = validateProfile(profile);
  if (errors.length > 0) {
    return { ok: false, message: `profile.json tiene ${errors.length} error(es):\n- ${errors.join('\n- ')}` };
  }
  return { ok: true, message: 'profile.json OK' };
}

export async function main(file = PROFILE_FILE, log = console) {
  const { ok, message } = await checkProfileFile(file);
  if (ok) {
    log.warn(message);
    return 0;
  }
  log.error(message);
  return 1;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main();
