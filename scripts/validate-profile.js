// Runs before every build (npm "prebuild"): a wrong edit to profile.json stops the build
// with a readable message instead of publishing a broken page.
import { readFile } from 'node:fs/promises';
import { validateProfile } from '../src/lib/validateProfile.js';

const file = new URL('../src/data/profile.json', import.meta.url);
let profile;
try {
  profile = JSON.parse(await readFile(file, 'utf8'));
} catch (error) {
  console.error(`profile.json no es JSON válido: ${error.message}`);
  process.exit(1);
}

const errors = validateProfile(profile);
if (errors.length > 0) {
  console.error(`profile.json tiene ${errors.length} error(es):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.warn('profile.json OK');
