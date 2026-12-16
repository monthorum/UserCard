import { hasWebGL } from './webgl.js';
import { parseStrapVariant } from '../components/badge/strapVariant.js';
import { createStrapStatsSummary } from '../components/badge/strapStats.js';

/**
 * What only the browser knows (WebGL, the URL). The prerender of the build (spec 02) has no browser, so
 * its snapshot is null; React hydrates with null and then re-renders with the browser's values, so both
 * first renders match. The snapshot is read once per URL (creating a WebGL context is not free).
 */
let browserSnapshot = null;
export function readBrowser() {
  const search = window.location.search;
  if (browserSnapshot?.search !== search) {
    browserSnapshot = {
      search,
      canRender3D: hasWebGL(),
      strapVariant: parseStrapVariant(search),
      // ?debug=cinta: the strap's mesh measurements go to window.__strapStats (for the stress tests).
      strapStats: createStrapStatsSummary(search),
    };
  }
  return browserSnapshot;
}

/** For tests: forget the snapshot, so the next render reads the browser again. */
export function resetBrowserSnapshot() {
  browserSnapshot = null;
}

// Nothing to subscribe to: WebGL support and the URL don't change while the page is open.
export const subscribe = () => () => {};
