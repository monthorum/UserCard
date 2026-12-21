// Google Analytics 4 with consent (spec 03). Nothing is loaded and nothing leaves the page until the
// visitor accepts "Analítica" in the cookie panel. The gtag function is defined here (no inline script,
// so the CSP needs no 'unsafe-inline'), and gtag.js is inserted only on the first grant.

/** Measurement ID of the "UserCard" web stream (public by nature: it travels in every hit). */
export const GA_ID = 'G-SRH9KVL93Y';
export const GTAG_URL = 'https://www.googletagmanager.com/gtag/js';

const DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };

/**
 * Cookie settings of GA4 (spec 07, OWASP A02/A05):
 * - cookie_domain = this host: with 'auto' GA first tries github.io, a public suffix the browser rejects.
 * - cookie_expires 0: _ga and _ga_<id> are session cookies, gone when the browser closes.
 * - Secure and SameSite=Strict. HttpOnly is not possible: the browser refuses it from JavaScript.
 * - No Google Signals and no ad personalization.
 */
export const COOKIE_CONFIG = (win) => ({
  cookie_domain: win.location.hostname,
  cookie_expires: 0,
  cookie_flags: 'SameSite=Strict;Secure',
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
});

export function createAnalytics({ id = GA_ID, win = globalThis.window, doc = globalThis.document } = {}) {
  let granted = false;
  let loaded = false;
  win.dataLayer = win.dataLayer ?? [];
  // gtag must push the `arguments` object itself: that's the format gtag.js reads from dataLayer.
  const gtag = function gtag() {
    win.dataLayer.push(arguments);
  };
  win.gtag = gtag;
  gtag('consent', 'default', { analytics_storage: 'denied', ...DENIED });

  const onEvent = (event) => {
    if (granted) gtag('event', event.detail.name, event.detail.params);
  };
  win.addEventListener('analitica', onEvent);

  function grant() {
    if (granted) return;
    granted = true;
    // Issue #50: the same cookie settings also go global, before consent is granted. In production Firefox
    // still showed _ga with GA's defaults (400 days, no Secure or SameSite, a try on github.io) although
    // the config carried these values: whatever writes the cookie first must already see them.
    if (!loaded) gtag('set', COOKIE_CONFIG(win));
    gtag('consent', 'update', { analytics_storage: 'granted', ...DENIED });
    // Spec 15 (issue #87): a second consent in the same visit. gtag.js only writes its cookies when it sends
    // a hit, and revoke() deleted them, so without this the visit went unmeasured until a reload.
    if (loaded) {
      gtag('event', 'page_view');
      return;
    }
    loaded = true;
    const params = new URLSearchParams(win.location.search);
    gtag('js', new Date());
    gtag('config', id, { ...COOKIE_CONFIG(win), ...(params.get('debug_mode') === '1' ? { debug_mode: true } : {}) });
    const strap = params.get('cinta');
    if (strap) gtag('event', 'estilo_cinta', { estilo: strap });
    const script = doc.createElement('script');
    script.async = true;
    script.src = `${GTAG_URL}?id=${encodeURIComponent(id)}`;
    // If Google is down or blocked, the page goes on without analytics (spec 03: caídas ocasionales).
    script.onerror = () => {};
    doc.head.appendChild(script);
  }

  function revoke() {
    granted = false;
    gtag('consent', 'update', { analytics_storage: 'denied', ...DENIED });
    // Delete GA's cookies (_ga, _ga_<id>) for this host and its parent domain.
    const host = win.location.hostname;
    for (const pair of doc.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!/^_ga/.test(name)) continue;
      for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
        doc.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      }
    }
  }

  const dispose = () => win.removeEventListener('analitica', onEvent);
  return { grant, revoke, dispose, isGranted: () => granted, gtag };
}
