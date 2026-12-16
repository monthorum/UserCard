// Runs after `vite build` (spec 02): writes the whole profile into dist/index.html, so search engines
// and AI crawlers that don't run JavaScript read it, and adds the generated SEO files (sitemap, llms.txt,
// robots.txt). Everything comes from src/entry-server.jsx, built by `vite build --ssr`.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const DIST = new URL('../dist/', import.meta.url);
export const SSR_ENTRY = new URL('../dist-ssr/entry-server.js', import.meta.url);
export const HEAD_MARK = '<!--seo-head-->';
export const ROOT_MARK = '<div id="root"></div>';

/** Puts the head tags and the rendered app into the built index.html; fails loudly if a mark is missing. */
export function inject(template, { head, html }) {
  for (const mark of [HEAD_MARK, ROOT_MARK]) {
    if (!template.includes(mark)) throw new Error(`dist/index.html no tiene la marca ${mark}`);
  }
  return template.replace(HEAD_MARK, head).replace(ROOT_MARK, `<div id="root">${html}</div>`);
}

export async function prerender({ dist = DIST, ssrEntry = SSR_ENTRY } = {}) {
  const { render } = await import(ssrEntry.href);
  const { head, html, files } = render();
  const index = new URL('index.html', dist);
  await writeFile(index, inject(await readFile(index, 'utf8'), { head, html }));
  for (const [name, content] of Object.entries(files)) await writeFile(new URL(name, dist), content);
  return Object.keys(files);
}

export async function main(options, log = console) {
  try {
    const files = await prerender(options);
    log.warn(`Prerender OK: index.html, ${files.join(', ')}`);
    return 0;
  } catch (error) {
    log.error(`Prerender falló: ${error.message}`);
    return 1;
  }
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main();
