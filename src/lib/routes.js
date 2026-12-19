// Clean routes of the static pages (spec 10). Each page is a folder with an index.html, so GitHub
// Pages serves it as /carpeta/ (no ".html" in the address). The old .html addresses stay as small
// redirect pages: GitHub Pages can't send a 301, and Google treats an instant meta refresh as one.
import { SITE_URL } from './site.js';

export const PRIVACY_DIR = 'privacidad/';
export const BLOG_DIR = 'blog/';
export const TIMELINE_DIR = 'proteccion-de-datos/linea-de-tiempo/';
export const VERSIONS_DIR = 'versiones/';
export const PROJECTS_DIR = 'proyectos/';
// Spec 14: the CV, generated from profile.json at build time.
export const CV_FILE = 'cv/manuel-mendoza-tapia-cv.pdf';
export const projectDir = (slug) => `${PROJECTS_DIR}${slug}/`;
export const LEGACY_PRIVACY_PATH = 'privacidad.html';

export const postDir = (slug) => `${BLOG_DIR}${slug}/`;
export const tagDir = (tag) => `${BLOG_DIR}etiqueta/${tag}/`;

/** The file a folder route is written to inside dist/. */
export const fileOf = (dir) => `${dir}index.html`;

/** The canonical address of a folder route. */
export const absolute = (dir) => `${SITE_URL}${dir}`;

const parts = (dir) => dir.split('/').filter(Boolean);

/**
 * Relative link from the page in folder `from` to the folder `to`, both relative to the site root
 * ('' is the portfolio). It keeps working when the site is served under another folder, like a fork.
 */
export function relative(from, to) {
  const a = parts(from);
  const b = parts(to);
  let same = 0;
  while (same < a.length && same < b.length && a[same] === b[same]) same++;
  const up = '../'.repeat(a.length - same);
  const down = b
    .slice(same)
    .map((part) => `${part}/`)
    .join('');
  return up ? `${up}${down}` : `./${down}`;
}

/** A redirect page for an old address: instant meta refresh, canonical to the new one and a visible link. */
export function redirectPage(oldPath, newDir) {
  const from = oldPath.slice(0, oldPath.lastIndexOf('/') + 1);
  const href = relative(from, newDir);
  const url = absolute(newDir);
  return `<!doctype html>
<html lang="es-CL">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta http-equiv="refresh" content="0; url=${href}" />
    <link rel="canonical" href="${url}" />
    <title>Esta página se movió</title>
  </head>
  <body>
    <p>Esta página se movió a <a href="${href}">${url}</a>.</p>
  </body>
</html>
`;
}

/** dist/ files for a list of [old path, new folder] pairs. */
export const redirectFiles = (pairs) => Object.fromEntries(pairs.map(([oldPath, newDir]) => [oldPath, redirectPage(oldPath, newDir)]));
