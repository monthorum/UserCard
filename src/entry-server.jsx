import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import profile from './data/profile.json';
import { PRIVACY_PATH, buildPrivacyPage } from './lib/privacy.js';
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
    pages: { [PRIVACY_PATH]: buildPrivacyPage(profile) },
    files: {
      'sitemap.xml': buildSitemap(profile),
      'llms.txt': buildLlmsTxt(profile),
      'robots.txt': buildRobots(),
    },
  };
}
