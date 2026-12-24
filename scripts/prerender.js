// Runs after `vite build` (spec 02): writes the whole profile into dist/index.html, so search engines
// and AI crawlers that don't run JavaScript read it, and adds the generated SEO files (sitemap, llms.txt,
// robots.txt). Everything comes from src/entry-server.jsx, built by `vite build --ssr`.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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

/**
 * Builds a static page (privacidad/, the blog, the law timeline) from the built index.html: same CSP, icons
 * and stylesheet, its own title and head, and no app script (nor the app's <noscript> notice).
 */
export function page(template, { title, head, html }, depth = 0) {
  // A page in a subfolder (blog/…/index.html) needs the template's "./" links (CSS, icons) one level up per folder.
  const base = depth ? template.replace(/(href|src)="\.\//g, `$1="${'../'.repeat(depth)}`) : template;
  // The app's own scripts leave the template first, so a page can bring its own module (spec 22).
  const shell = base
    .replace(/\s*<script type="module"[^>]*><\/script>/g, '')
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    .replace(/\s*<noscript>[\s\S]*?<\/noscript>/g, '')
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  return inject(shell, { head, html });
}

export async function prerender({ dist = DIST, ssrEntry = SSR_ENTRY } = {}) {
  const { render } = await import(ssrEntry.href);
  const { head, html, files, pages = {} } = render();
  const index = new URL('index.html', dist);
  const template = await readFile(index, 'utf8');
  await writeFile(index, inject(template, { head, html }));
  for (const [name, content] of Object.entries(pages)) {
    const target = new URL(name, dist);
    await mkdir(new URL('./', target), { recursive: true });
    await writeFile(target, page(template, content, name.split('/').length - 1));
  }
  for (const [name, content] of Object.entries(files)) {
    const target = new URL(name, dist);
    await mkdir(new URL('./', target), { recursive: true });
    // A file can be a promise (the CV in PDF, spec 14).
    await writeFile(target, await content);
  }
  return [...Object.keys(pages), ...Object.keys(files)];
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
