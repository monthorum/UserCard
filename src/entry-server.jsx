import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import profile from './data/profile.json';
import { buildHeadTags, buildLlmsTxt, buildRobots, buildSitemap } from './lib/seo.js';

/** Used by scripts/prerender.js after `vite build`: the page's HTML and the SEO files (spec 02). */
export function render() {
  return {
    html: renderToString(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
    head: buildHeadTags(profile),
    files: {
      'sitemap.xml': buildSitemap(profile),
      'llms.txt': buildLlmsTxt(profile),
      'robots.txt': buildRobots(),
    },
  };
}
