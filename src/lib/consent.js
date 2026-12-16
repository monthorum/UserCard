import * as CookieConsent from 'vanilla-cookieconsent';
import { GA_ID } from './analytics.js';

export const PRIVACY_URL = 'https://github.com/monthorum/UserCard/blob/main/docs/privacidad.md';
const GA_COOKIE_SUFFIX = GA_ID.replace(/^G-/, '');

/** Texts of the banner and the preferences panel (spec 03), in Spanish. */
export const TRANSLATION = {
  consentModal: {
    title: 'Cookies',
    description: 'Uso cookies de Google Analytics para saber qué secciones del portafolio interesan. Tú decides.',
    acceptAllBtn: 'Aceptar todo',
    acceptNecessaryBtn: 'Rechazar todo',
    showPreferencesBtn: 'Configurar',
  },
  preferencesModal: {
    title: 'Preferencias de cookies',
    acceptAllBtn: 'Aceptar todo',
    acceptNecessaryBtn: 'Rechazar todo',
    savePreferencesBtn: 'Guardar mi elección',
    closeIconLabel: 'Cerrar',
    sections: [
      {
        title: 'Necesarias',
        description: 'Guardan tu elección de cookies para no volver a preguntarte. Siempre están activas.',
        linkedCategory: 'necessary',
        cookieTable: {
          headers: { name: 'Cookie', duration: 'Duración', description: 'Para qué' },
          body: [{ name: 'cc_cookie', duration: '6 meses', description: 'Recordar tu elección de cookies.' }],
        },
      },
      {
        title: 'Analítica (Google Analytics)',
        description:
          'Cuenta visitas y qué se usa (copiar skills, dar vuelta la tarjeta, abrir LinkedIn). No guarda tu nombre ni tu correo. Está apagada hasta que la actives.',
        linkedCategory: 'analytics',
        cookieTable: {
          headers: { name: 'Cookie', duration: 'Duración', description: 'Para qué' },
          body: [
            { name: '_ga', duration: '2 años', description: 'Distinguir visitas de forma anónima.' },
            { name: `_ga_${GA_COOKIE_SUFFIX}`, duration: '2 años', description: 'Mantener la sesión de la visita.' },
          ],
        },
      },
      {
        title: '¿Dónde se procesan tus datos?',
        description: `El responsable es Manuel Mendoza Tapia (Santiago, Chile). Google actúa como encargado del tratamiento y puede procesar los datos en servidores fuera de Chile, incluido EE. UU. No se usan para publicidad ni se venden. Puedes retirar tu consentimiento cuando quieras desde "Preferencias de cookies", al pie de la página, y pedir que se eliminen tus datos escribiendo a manuelmendozatapia02@gmail.com. <a href="${PRIVACY_URL}" target="_blank" rel="noopener noreferrer">Aviso de privacidad</a>.`,
      },
    ],
  },
};

/**
 * Starts the cookie banner. Analytics follows the visitor's choice: granted only with "Analítica"
 * accepted. With Global Privacy Control the banner is not shown (analytics stays off), but the
 * preferences panel still opens from the footer if the visitor wants to choose.
 */
export function setupConsent({ analytics, cc = CookieConsent, nav = globalThis.navigator } = {}) {
  const sync = () => (cc.acceptedCategory('analytics') ? analytics.grant() : analytics.revoke());
  return cc.run({
    autoShow: !nav?.globalPrivacyControl,
    guiOptions: {
      consentModal: { layout: 'box', position: 'bottom left', equalWeightButtons: true },
      preferencesModal: { layout: 'box', equalWeightButtons: true },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      analytics: { autoClear: { cookies: [{ name: /^_ga/ }] } },
    },
    onConsent: sync,
    onChange: sync,
    language: { default: 'es', translations: { es: TRANSLATION } },
  });
}

/** Opens the preferences panel (footer link "Preferencias de cookies"). */
export function showCookiePreferences(cc = CookieConsent) {
  cc.showPreferences();
}
