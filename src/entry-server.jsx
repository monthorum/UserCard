import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import profile from './data/profile.json';
import { blogRedirects, browserScript, buildBlogPages, loadPosts, postAssets } from './lib/blog.js';
import { PRIVACY_PATH, PRIVACY_REDIRECT, buildPrivacyPage } from './lib/privacy.js';
import { BLOG_DIR, CV_FILE, redirectFiles } from './lib/routes.js';
import { cvBlocks, renderCvPdf } from './lib/cv.js';
import { BUILD_DATE, COMMIT, VERSION } from './lib/version.js';
import { buildHeadTags, buildLlmsTxt, buildRobots, buildSitemap } from './lib/seo.js';
import { TIMELINE_PATH, buildTimelinePage } from './lib/timeline.js';
import { VERSIONS_PATH, buildVersionsPage, parseChangelog } from './lib/versions.js';
import { buildProjectPages, loadProjects } from './lib/projects.js';
import { readdirSync, statSync } from 'node:fs';
import { join, relative as relativePath } from 'node:path';
import changelog from '../CHANGELOG.md?raw';
import interactiveSource from './lib/blogInteractive.js?raw';
import viewsSource from './lib/blogViews.js?raw';
import comicCss from './styles/blog-comic.css?raw';
import diagramCss from './styles/blog-diagramas.css?raw';

/** Blog posts (spec 08), read at build time: an invalid post stops the build with its errors. */
export const POST_FILES = import.meta.glob('../content/investigacion/*.md', { query: '?raw', import: 'default', eager: true });

/** Spec 16: flowcharts rendered by `npm run blog:diagramas` and the details of each post's figures. */
export const DIAGRAM_FILES = import.meta.glob('../content/investigacion/*/diagramas/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});
export const DETAIL_FILES = import.meta.glob('../content/investigacion/*/detalles.json', { import: 'default', eager: true });

/** Project pages (spec 12): their Markdown, validated at build time. */
export const PROJECT_FILES = import.meta.glob('../content/proyectos/*.md', { query: '?raw', import: 'default', eager: true });

/** The evidence of the project pages: { 'proyectos/<slug>/<file>': bytes }, from public/proyectos/. */
export function evidenceFiles(root = join(process.cwd(), 'public')) {
  const out = {};
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else out[relativePath(root, path).split('\\').join('/')] = statSync(path).size;
    }
  };
  walk(join(root, 'proyectos'));
  return out;
}

/**
 * Used by scripts/prerender.js after `vite build`: the page's HTML, the static pages, the SEO files
 * (spec 02) and the redirects from the old .html addresses (spec 10). `now` is the build day.
 */
export function render(now = Date.now(), files = evidenceFiles()) {
  const posts = loadPosts(POST_FILES);
  const projects = loadProjects(PROJECT_FILES, { profile, postSlugs: posts.map((p) => p.slug), files });
  const assets = postAssets(DIAGRAM_FILES, DETAIL_FILES);
  return {
    html: renderToString(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
    head: buildHeadTags(profile),
    pages: {
      [PRIVACY_PATH]: buildPrivacyPage(profile),
      [TIMELINE_PATH]: buildTimelinePage(profile, now),
      [VERSIONS_PATH]: buildVersionsPage(profile, changelog),
      ...buildBlogPages(profile, posts, assets),
      ...buildProjectPages(profile, projects, posts),
    },
    files: {
      'sitemap.xml': buildSitemap(profile, posts, parseChangelog(changelog)[0].date, projects),
      'llms.txt': buildLlmsTxt(profile, posts),
      'robots.txt': buildRobots(),
      // Spec 14: a promise of the PDF bytes; the prerender waits for it.
      [CV_FILE]: renderCvPdf(cvBlocks(profile, { version: VERSION, commit: COMMIT }), {
        title: `CV · ${profile.name}`,
        author: profile.name,
        date: BUILD_DATE,
      }),
      // Spec 16: the script and styles of the posts with figures, served from the site (CSP 'self').
      [`${BLOG_DIR}interactivo.js`]: browserScript(interactiveSource),
      [`${BLOG_DIR}vistas.js`]: browserScript(viewsSource, 'blogViews'),
      [`${BLOG_DIR}diagramas.css`]: diagramCss,
      // Spec 22: blog/comic.js comes from `vite build` (src/comic/main.js); only its styles are written here.
      [`${BLOG_DIR}comic.css`]: comicCss,
      ...redirectFiles([PRIVACY_REDIRECT, ...blogRedirects(posts)]),
    },
  };
}
