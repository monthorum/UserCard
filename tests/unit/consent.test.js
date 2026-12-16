import { describe, expect, it, vi } from 'vitest';
import { PRIVACY_URL, setupConsent, showCookiePreferences, TRANSLATION } from '../../src/lib/consent.js';

const fakeCc = (accepted) => ({ run: vi.fn((config) => config), acceptedCategory: vi.fn(() => accepted), showPreferences: vi.fn() });
const fakeAnalytics = () => ({ grant: vi.fn(), revoke: vi.fn() });

describe('setupConsent', () => {
  it('muestra el banner con Aceptar, Rechazar y Configurar del mismo peso; la analítica parte apagada', () => {
    const cc = fakeCc(false);
    const config = setupConsent({ analytics: fakeAnalytics(), cc, nav: {} });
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
    const config = setupConsent({ analytics, cc: fakeCc(accepted), nav: {} });
    config.onConsent();
    config.onChange();
    expect(analytics[method]).toHaveBeenCalledTimes(2);
  });

  it('con Global Privacy Control no muestra el banner (la analítica queda apagada)', () => {
    expect(setupConsent({ analytics: fakeAnalytics(), cc: fakeCc(false), nav: { globalPrivacyControl: true } }).autoShow).toBe(false);
    expect(setupConsent({ analytics: fakeAnalytics(), cc: fakeCc(false), nav: undefined }).autoShow).toBe(true);
  });

  it('el panel explica las cookies y dónde se procesan los datos', () => {
    const sections = TRANSLATION.preferencesModal.sections;
    expect(sections.map((s) => s.title)).toEqual(['Necesarias', 'Analítica (Google Analytics)', '¿Dónde se procesan tus datos?']);
    expect(sections[1].cookieTable.body.map((c) => c.name)).toEqual(['_ga', '_ga_SRH9KVL93Y']);
    expect(sections[2].description).toContain('fuera de Chile');
    expect(sections[2].description).toContain(PRIVACY_URL);
  });

  it('el enlace del pie abre las preferencias', () => {
    const cc = fakeCc(false);
    showCookiePreferences(cc);
    expect(cc.showPreferences).toHaveBeenCalled();
  });
});
