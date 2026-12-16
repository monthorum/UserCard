import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import profile from './data/profile.json';
import { buildBlogPages, loadPosts } from './lib/blog.js';
import { PRIVACY_PATH, buildPrivacyPage } from './lib/privacy.js';
import { buildHeadTags, buildLlmsTxt, buildRobots, buildSitemap } from './lib/seo.js';

/** Blog posts (spec 08), read at build time: an invalid post stops the build with its errors. */
export const POST_FILES = import.meta.glob('../content/investigacion/*.md', { query: '?raw', import: 'default', eager: true });

/** Used by scripts/prerender.js after `vite build`: the page's HTML and the SEO files (spec 02). */
export function render() {
  const posts = loadPosts(POST_FILES);
  return {
    html: renderToString(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
    head: buildHeadTags(profile),
    pages: { [PRIVACY_PATH]: buildPrivacyPage(profile), ...buildBlogPages(profile, posts) },
    files: {
      'sitemap.xml': buildSitemap(profile, posts),
      'llms.txt': buildLlmsTxt(profile, posts),
      'robots.txt': buildRobots(),
    },
  };
}
