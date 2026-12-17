// Spec 06, after prerender: Subresource Integrity on every <script>, modulepreload and stylesheet of
// every generated HTML (the browser refuses an altered file), and dist/version.json.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { buildInfo } from './build-info.js';

export const DIST = new URL('../dist/', import.meta.url);

/** "sha384-…" for a file's bytes. */
export const sri = (bytes) => `sha384-${createHash('sha384').update(bytes).digest('base64')}`;

// Case-insensitive: HTML tag and attribute names are, so <SCRIPT SRC=…> must be matched too (CodeQL).
const TAG = /<(script|link)\b[^>]*>/gi;

/**
 * Adds integrity="…" to local scripts, modulepreloads and stylesheets. `hashOf(path)` gives the hash of
 * a path relative to the HTML file; tags that already have integrity, or point elsewhere, are left alone.
 */
export async function addIntegrity(html, hashOf) {
  let out = '';
  let last = 0;
  for (const match of html.matchAll(TAG)) {
    const tag = match[0];
    const name = match[1].toLowerCase();
    const isScript = name === 'script' && /\bsrc="/i.test(tag);
    const isLink = name === 'link' && /\brel="(stylesheet|modulepreload)"/i.test(tag);
    const url = tag.match(/\b(?:src|href)="([^"]+)"/i)?.[1];
    let next = tag;
    if ((isScript || isLink) && url && !/^[a-z]+:|^\/\//i.test(url) && !/\bintegrity=/i.test(tag)) {
      const extra = `${/\bcrossorigin\b/i.test(tag) ? '' : ' crossorigin'} integrity="${await hashOf(url)}"`;
      next = tag.replace(/\s*\/?>$/, (end) => `${extra}${end}`);
    }
    out += html.slice(last, match.index) + next;
    last = match.index + tag.length;
  }
  return out + html.slice(last);
}

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? htmlFiles(new URL(`${e.name}/`, dir)) : e.name.endsWith('.html') ? [new URL(e.name, dir)] : [])),
  );
  return nested.flat();
}

export async function protect({ dist = DIST, info = buildInfo() } = {}) {
  const files = await htmlFiles(dist);
  for (const file of files) {
    const html = await readFile(file, 'utf8');
    const out = await addIntegrity(html, async (url) => sri(await readFile(new URL(url, file))));
    await writeFile(file, out);
  }
  await writeFile(new URL('version.json', dist), `${JSON.stringify(info, null, 2)}\n`);
  return files.length;
}

export async function main(options, log = console) {
  try {
    const count = await protect(options);
    log.warn(`Integridad OK: SRI en ${count} páginas y version.json`);
    return 0;
  } catch (error) {
    log.error(`Integridad falló: ${error.message}`);
    return 1;
  }
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main();
