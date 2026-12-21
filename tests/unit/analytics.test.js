// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAnalytics, GA_ID, GTAG_URL } from '../../src/lib/analytics.js';
import { track } from '../../src/lib/track.js';

const COOKIES = {
  cookie_domain: 'localhost',
  cookie_expires: 0,
  cookie_flags: 'SameSite=Strict;Secure',
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
};
const calls = () => window.dataLayer.map((args) => Array.from(args));
const scripts = () => [...document.head.querySelectorAll('script')].filter((s) => s.src.startsWith(GTAG_URL));

let analytics;
beforeEach(() => {
  delete window.dataLayer;
  delete window.gtag;
  document.head.innerHTML = '';
  window.history.replaceState(null, '', '/');
});
afterEach(() => analytics?.dispose());

describe('createAnalytics', () => {
  it('spec 15: aceptar → rechazar → aceptar en la misma visita deja el dataLayer en este orden', () => {
    analytics = createAnalytics();
    analytics.grant();
    analytics.revoke();
    analytics.grant();
    const granted = { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
    const denied = { ...granted, analytics_storage: 'denied' };
    expect(calls().map((call) => (call[0] === 'js' ? ['js'] : call))).toEqual([
      ['consent', 'default', denied],
      ['set', COOKIES],
      ['consent', 'update', granted],
      ['js'],
      ['config', GA_ID, COOKIES],
      ['consent', 'update', denied],
      ['consent', 'update', granted],
      ['event', 'page_view'],
    ]);
    expect(scripts()).toHaveLength(1);
  });

  it('spec 15: el primer consentimiento no manda page_view (lo manda el config) y rechazar no manda nada', () => {
    analytics = createAnalytics();
    analytics.grant();
    analytics.revoke();
    track('dar_vuelta_tarjeta', { lado: 'qr' });
    const names = calls().map((call) => call[0] + (call[1] === 'page_view' ? ':page_view' : ''));
    expect(names).not.toContain('event:page_view');
    expect(calls().filter((call) => call[0] === 'event')).toEqual([]);
  });

  it('sin consentimiento: todo denegado, sin script de Google y sin eventos', () => {
    analytics = createAnalytics();
    track('copiar_skills', { alcance: 'todas', cantidad: 3 });
    expect(calls()).toEqual([
      ['consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }],
    ]);
    expect(scripts()).toHaveLength(0);
    expect(window.gtag).toBe(analytics.gtag);
    expect(analytics.isGranted()).toBe(false);
  });

  it('al aceptar: actualiza el consentimiento, configura GA4 una vez, carga gtag.js y envía eventos', () => {
    analytics = createAnalytics();
    analytics.grant();
    analytics.grant(); // twice: no second load
    track('dar_vuelta_tarjeta', { lado: 'qr' });
    const list = calls();
    // Issue #50: the cookie settings go global first, before consent is granted.
    expect(list[1]).toEqual(['set', COOKIES]);
    expect(list[2]).toEqual([
      'consent',
      'update',
      { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ]);
    expect(list[3][0]).toBe('js');
    // Spec 07: session cookies on this host, Secure + SameSite=Strict, no Google Signals or ad personalization.
    expect(list[4]).toEqual(['config', GA_ID, COOKIES]);
    expect(list.filter((call) => call[0] === 'set')).toHaveLength(1);
    expect(list.at(-1)).toEqual(['event', 'dar_vuelta_tarjeta', { lado: 'qr' }]);
    expect(scripts()).toHaveLength(1);
    expect(scripts()[0].src).toBe(`${GTAG_URL}?id=${GA_ID}`);
    expect(scripts()[0].async).toBe(true);
    expect(() => scripts()[0].onerror()).not.toThrow(); // Google down: nothing breaks
  });

  it('con ?debug_mode=1 y ?cinta= los manda al configurar', () => {
    window.history.replaceState(null, '', '/?debug_mode=1&cinta=c');
    analytics = createAnalytics();
    analytics.grant();
    expect(calls()).toContainEqual(['config', GA_ID, { ...COOKIES, debug_mode: true }]);
    expect(calls()).toContainEqual(['event', 'estilo_cinta', { estilo: 'c' }]);
  });

  it('al rechazar después de aceptar: deja de enviar, no recarga gtag.js y borra las cookies _ga', () => {
    analytics = createAnalytics();
    analytics.grant();
    document.cookie = '_ga=GA1.1.1; path=/';
    document.cookie = '_ga_SRH9KVL93Y=GS1; path=/';
    document.cookie = 'otra=1; path=/';
    analytics.revoke();
    track('contacto', { destino: 'linkedin' });
    expect(calls().at(-1)).toEqual([
      'consent',
      'update',
      { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' },
    ]);
    expect(document.cookie).toBe('otra=1');
    analytics.grant();
    expect(scripts()).toHaveLength(1);
  });

  it('reutiliza un dataLayer existente y deja de escuchar al liberarse', () => {
    window.dataLayer = [['previo']];
    analytics = createAnalytics({ id: 'G-TEST' });
    analytics.grant();
    analytics.dispose();
    track('copiar_skills', {});
    expect(window.dataLayer[0]).toEqual(['previo']);
    expect(calls().some((c) => c[0] === 'event' && c[1] === 'copiar_skills')).toBe(false);
    expect(scripts()[0].src).toBe(`${GTAG_URL}?id=G-TEST`);
    analytics = undefined;
  });
});
