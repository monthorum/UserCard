import * as CookieConsent from 'vanilla-cookieconsent';
import { GA_ID } from './analytics.js';
import { CONTACT_EMAIL, RESPONSE_BUSINESS_DAYS, consentDays, consentRevision } from './legal.js';

/** The privacy and terms page, inside the portfolio (spec 07). */
export const PRIVACY_URL = './privacidad.html';
const RIGHTS_LINK = `<a href="${PRIVACY_URL}#derechos">Ver tus derechos →</a>`;
const GA_COOKIE_SUFFIX = GA_ID.replace(/^G-/, '');

/** Texts of the banner and the preferences panel (spec 03), in Spanish. */
export const TRANSLATION = {
  consentModal: {
    title: 'Cookies',
    description: `Uso cookies de Google Analytics para saber qué secciones del portafolio interesan. Tú decides. Tienes derecho a acceder, corregir, eliminar y oponerte al uso de tus datos. ${RIGHTS_LINK}`,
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
        description:
          'Guardan tu elección para no volver a preguntarte. Se guarda en el almacenamiento local de tu navegador: no viaja a ningún servidor. Siempre está activa.',
        linkedCategory: 'necessary',
        cookieTable: {
          headers: { name: 'Cookie', duration: 'Duración', description: 'Para qué' },
          body: [{ name: 'cc_cookie', duration: '30 días', description: 'Recordar tu elección (almacenamiento local, no es una cookie).' }],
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
            { name: '_ga', duration: 'Hasta cerrar el navegador', description: 'Distinguir visitas de forma anónima.' },
            { name: `_ga_${GA_COOKIE_SUFFIX}`, duration: 'Hasta cerrar el navegador', description: 'Mantener la sesión de la visita.' },
          ],
        },
      },
      {
        title: '¿Dónde se procesan tus datos?',
        description: `El responsable es Manuel Mendoza Tapia (Santiago, Chile). Google actúa como encargado del tratamiento y puede procesar los datos en servidores fuera de Chile, incluido EE. UU. No se usan para publicidad ni se venden. Puedes retirar tu consentimiento cuando quieras desde "Preferencias de cookies", al pie de la página. Para ejercer tus derechos escribe a ${CONTACT_EMAIL}: es gratis y respondo en un máximo de ${RESPONSE_BUSINESS_DAYS} días hábiles. <a href="${PRIVACY_URL}">Privacidad y términos de uso</a>.`,
      },
    ],
  },
};

/**
 * Starts the cookie banner. Analytics follows the visitor's choice: granted only with "Analítica"
 * accepted. With Global Privacy Control the banner is not shown (analytics stays off), but the
 * preferences panel still opens from the footer if the visitor wants to choose.
 */
export function setupConsent({
  analytics,
  cc = CookieConsent,
  nav = globalThis.navigator,
  now = Date.now,
  doc = globalThis.document,
} = {}) {
  removeLegacyCookie(doc);
  const sync = () => (cc.acceptedCategory('analytics') ? analytics.grant() : analytics.revoke());
  const config = cc.run({
    autoShow: !nav?.globalPrivacyControl,
    // Spec 07: the choice lives in localStorage (it never travels to a server), lasts 30 days but never
    // past the day Ley 21.719 takes effect, and that day the revision goes up so the banner asks again.
    revision: consentRevision(now()),
    cookie: { name: 'cc_cookie', useLocalStorage: true, expiresAfterDays: () => consentDays(now()), sameSite: 'Strict', secure: true },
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
  // Issue #54: without a valid consent for analytics (none yet, expired, rejected, or a new revision),
  // _ga cookies left from an earlier visit are deleted. The library only clears them when the choice
  // changes, so an old _ga stayed in the browser and travelled with every request.
  Promise.resolve(config).then(() => {
    if (!(cc.validConsent() && cc.acceptedCategory('analytics'))) analytics.revoke();
  });
  return config;
}

/** Until spec 07 the choice was a 6-month cookie; it now lives in localStorage, so the old cookie is deleted. */
export function removeLegacyCookie(doc) {
  const host = doc.location.hostname;
  for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) doc.cookie = `cc_cookie=; Max-Age=0; path=/${domain}`;
}

/** Opens the preferences panel (footer link "Preferencias de cookies"). */
export function showCookiePreferences(cc = CookieConsent) {
  cc.showPreferences();
}
