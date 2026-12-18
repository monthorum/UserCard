import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import profile from './data/profile.json';
import { blogRedirects, buildBlogPages, loadPosts } from './lib/blog.js';
import { PRIVACY_PATH, PRIVACY_REDIRECT, buildPrivacyPage } from './lib/privacy.js';
import { redirectFiles } from './lib/routes.js';
import { buildHeadTags, buildLlmsTxt, buildRobots, buildSitemap } from './lib/seo.js';
import { TIMELINE_PATH, buildTimelinePage } from './lib/timeline.js';
import { VERSIONS_PATH, buildVersionsPage, parseChangelog } from './lib/versions.js';
import changelog from '../CHANGELOG.md?raw';

/** Blog posts (spec 08), read at build time: an invalid post stops the build with its errors. */
export const POST_FILES = import.meta.glob('../content/investigacion/*.md', { query: '?raw', import: 'default', eager: true });

/**
 * Used by scripts/prerender.js after `vite build`: the page's HTML, the static pages, the SEO files
 * (spec 02) and the redirects from the old .html addresses (spec 10). `now` is the build day.
 */
export function render(now = Date.now()) {
  const posts = loadPosts(POST_FILES);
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
      ...buildBlogPages(profile, posts),
    },
    files: {
      'sitemap.xml': buildSitemap(profile, posts, parseChangelog(changelog)[0].date),
      'llms.txt': buildLlmsTxt(profile, posts),
      'robots.txt': buildRobots(),
      ...redirectFiles([PRIVACY_REDIRECT, ...blogRedirects(posts)]),
    },
  };
}
