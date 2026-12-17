import { describe, expect, it, vi } from 'vitest';
import { PRIVACY_URL, removeLegacyCookie, setupConsent, showCookiePreferences, TRANSLATION } from '../../src/lib/consent.js';

it('spec 10: el banner enlaza la ruta limpia de la privacidad', () => {
  expect(PRIVACY_URL).toBe('./privacidad/');
});
import { CONTACT_EMAIL } from '../../src/lib/legal.js';

const fakeCc = (accepted, valid = true) => ({
  run: vi.fn((config) => config),
  acceptedCategory: vi.fn(() => accepted),
  validConsent: vi.fn(() => valid),
  showPreferences: vi.fn(),
});
const fakeAnalytics = () => ({ grant: vi.fn(), revoke: vi.fn() });
const fakeDoc = () => {
  const writes = [];
  return {
    writes,
    location: { hostname: 'monthorum.github.io' },
    set cookie(value) {
      writes.push(value);
    },
  };
};
const doc = fakeDoc();

describe('setupConsent', () => {
  it('muestra el banner con Aceptar, Rechazar y Configurar del mismo peso; la analítica parte apagada', () => {
    const cc = fakeCc(false);
    const config = setupConsent({ analytics: fakeAnalytics(), cc, nav: {}, doc });
    expect(config.autoShow).toBe(true);
    expect(config.guiOptions.consentModal.equalWeightButtons).toBe(true);
    expect(config.categories.necessary).toEqual({ enabled: true, readOnly: true });
    expect(config.categories.analytics.enabled).toBeUndefined();
    expect(config.language.translations.es).toBe(TRANSLATION);
  });

  it.each([
    [true, 'grant'],
    [false, 'revoke'],
  ])('con analítica aceptada=%s, onConsent y onChange llaman a %s', (accepted, method) => {
    const analytics = fakeAnalytics();
    const config = setupConsent({ analytics, cc: fakeCc(accepted), nav: {}, doc });
    config.onConsent();
    config.onChange();
    expect(analytics[method]).toHaveBeenCalledTimes(2);
  });

  it('con Global Privacy Control no muestra el banner (la analítica queda apagada)', () => {
    expect(setupConsent({ analytics: fakeAnalytics(), cc: fakeCc(false), nav: { globalPrivacyControl: true }, doc }).autoShow).toBe(false);
    expect(setupConsent({ analytics: fakeAnalytics(), cc: fakeCc(false), nav: undefined, doc }).autoShow).toBe(true);
  });

  it('el panel explica las cookies y dónde se procesan los datos', () => {
    const sections = TRANSLATION.preferencesModal.sections;
    expect(sections.map((s) => s.title)).toEqual(['Necesarias', 'Analítica (Google Analytics)', '¿Dónde se procesan tus datos?']);
    expect(sections[1].cookieTable.body.map((c) => c.name)).toEqual(['_ga', '_ga_SRH9KVL93Y']);
    expect(sections[2].description).toContain('fuera de Chile');
    expect(sections[2].description).toContain(PRIVACY_URL);
  });

  it('spec 07: la elección vive en localStorage, Secure y SameSite=Strict, 30 días con tope en la Ley 21.719', () => {
    const before = setupConsent({
      analytics: fakeAnalytics(),
      cc: fakeCc(false),
      nav: {},
      doc,
      now: () => Date.parse('2027-10-01T12:00:00-03:00'),
    });
    expect(before.cookie).toMatchObject({ name: 'cc_cookie', useLocalStorage: true, sameSite: 'Strict', secure: true });
    expect(before.cookie.expiresAfterDays()).toBeCloseTo(13.5 - 1 / 1440, 9);
    expect(before.revision).toBe(0);
    const after = setupConsent({
      analytics: fakeAnalytics(),
      cc: fakeCc(false),
      nav: {},
      doc,
      now: () => Date.parse('2027-10-15T12:00:00-03:00'),
    });
    expect(after.cookie.expiresAfterDays()).toBe(30);
    expect(after.revision).toBe(1);
  });

  it('borra la cookie cc_cookie antigua (ahora la elección está en localStorage)', () => {
    const d = fakeDoc();
    removeLegacyCookie(d);
    expect(d.writes).toEqual([
      'cc_cookie=; Max-Age=0; path=/',
      'cc_cookie=; Max-Age=0; path=/; domain=monthorum.github.io',
      'cc_cookie=; Max-Age=0; path=/; domain=.monthorum.github.io',
    ]);
  });

  it('el banner recuerda los derechos y enlaza la página de privacidad; el panel da el correo y el plazo', () => {
    expect(TRANSLATION.consentModal.description).toContain('acceder, corregir, eliminar y oponerte');
    expect(TRANSLATION.consentModal.description).toContain(`${PRIVACY_URL}#derechos`);
    const where = TRANSLATION.preferencesModal.sections[2].description;
    expect(where).toContain(CONTACT_EMAIL);
    expect(where).toContain('2 días hábiles');
    expect(TRANSLATION.preferencesModal.sections[1].cookieTable.body.every((c) => c.duration === 'Hasta cerrar el navegador')).toBe(true);
  });

  it.each([
    ['sin consentimiento válido', false, false, 1],
    ['con consentimiento válido pero sin analítica', false, true, 1],
    ['con analítica aceptada', true, true, 0],
  ])('issue #54: al iniciar, %s borra las _ga que quedaron (revoke %i vez)', async (_, accepted, valid, revokes) => {
    const analytics = fakeAnalytics();
    setupConsent({ analytics, cc: fakeCc(accepted, valid), nav: {}, doc });
    await Promise.resolve();
    await Promise.resolve();
    expect(analytics.revoke).toHaveBeenCalledTimes(revokes);
  });

  it('el enlace del pie abre las preferencias', () => {
    const cc = fakeCc(false);
    showCookiePreferences(cc);
    expect(cc.showPreferences).toHaveBeenCalled();
  });
});
