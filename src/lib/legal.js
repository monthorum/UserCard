// Legal data of the site (spec 07): one source for the law dates, the official links and the
// response time. If Ley 21.719 is postponed again, change LEY_21719_VIGENCIA in a fix-* PR.

/** Ley 21.719 takes effect on this day (Ley 21.855, Diario Oficial 23-nov-2026), Santiago time. */
export const LEY_21719_VIGENCIA = '2027-10-15';
export const VIGENCIA_MS = Date.parse(`${LEY_21719_VIGENCIA}T00:00:00-03:00`);

/** Days to answer a rights request: art. 16 of Ley 19.628 (in force), the strictest of the three. */
export const RESPONSE_BUSINESS_DAYS = 2;
export const CONSENT_DAYS = 30;
export const CONTACT_EMAIL = 'manuelmendozatapia02@gmail.com';
export const NOTICE_VERSION = '2.0';
export const NOTICE_DATE = '2026-12-16';
export const REPO_URL = 'https://github.com/monthorum/UserCard';

const DAY_MS = 864e5;
const MARGIN_MS = 60_000;

/** True from the day Ley 21.719 takes effect. */
export const isLey21719 = (now = Date.now()) => now >= VIGENCIA_MS;

/**
 * Days the consent choice lasts: 30, but never past the day the new law takes effect, so no consent
 * given under Ley 19.628 survives the change. After that day it is 30 again (the cap must not apply).
 */
export function consentDays(now = Date.now()) {
  if (isLey21719(now)) return CONSENT_DAYS;
  // Fractions of a day, not whole days: with Math.floor the last day gave 0 and the choice was not saved
  // (found by the E2E test). The revision going up that day also invalidates any older choice.
  // One minute of margin: the library adds the days to its own Date.now(), read a few ms after this
  // one, so without it the choice expired 1 ms after the law (E2E, issue #60).
  return Math.min(CONSENT_DAYS, Math.max(0, (VIGENCIA_MS - now - MARGIN_MS) / DAY_MS));
}

/** Consent revision: it goes up the day Ley 21.719 takes effect, so the banner asks again. */
export const consentRevision = (now = Date.now()) => (isLey21719(now) ? 1 : 0);

/** Days left until Ley 21.719 takes effect (negative once it is in force). */
export const daysToLey21719 = (now = Date.now()) => Math.ceil((VIGENCIA_MS - now) / DAY_MS);

/** Official texts of the rules that protect the visitors' data, with their state. */
export const LAWS = [
  {
    id: 'ley-19628',
    name: 'Ley 19.628, sobre protección de la vida privada',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=141599',
    status: 'Vigente hoy en Chile',
    about: 'Exige tu consentimiento expreso y te da derecho a información, acceso, rectificación, cancelación y bloqueo.',
  },
  {
    id: 'ley-21719',
    name: 'Ley 21.719, de protección de datos personales',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209272',
    status: 'Rige desde el 15 de octubre de 2027',
    about: 'Reforma la Ley 19.628: suma oposición y portabilidad, y crea la Agencia de Protección de Datos Personales.',
  },
  {
    id: 'ley-21855',
    name: 'Ley 21.855, que posterga la Ley 21.719',
    url: 'https://www.bcn.cl/leychile/navegar?idLey=21855',
    status: 'Publicada el 23 de noviembre de 2026',
    about: 'Fija el 15 de octubre de 2027 como fecha de entrada en vigencia de la Ley 21.719.',
  },
  {
    id: 'constitucion',
    name: 'Constitución Política de Chile, artículo 19 N° 4',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=242302',
    status: 'Vigente',
    about: 'Asegura el respeto y la protección de la vida privada y de los datos personales.',
  },
  {
    id: 'rgpd',
    name: 'Reglamento General de Protección de Datos (UE) 2016/679',
    url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    status: 'Vigente para visitas desde la Unión Europea y el EEE',
    about: 'Se aplica porque Google Analytics mide visitas desde la UE (art. 3.2.b).',
  },
  {
    id: 'rgpd-articulos',
    name: 'RGPD por artículo (gdpr-info.eu)',
    url: 'https://gdpr-info.eu/',
    status: 'Referencia',
    about: 'El mismo reglamento, para leerlo artículo por artículo.',
  },
  {
    id: 'ccpa',
    name: 'Ley de Privacidad del Consumidor de California (CCPA/CPRA)',
    url: 'https://oag.ca.gov/privacy/ccpa',
    status: 'Referencia: no aplica a este sitio',
    about: 'Cubre a empresas con fines de lucro sobre ciertos umbrales; este portafolio personal no los alcanza.',
  },
  {
    id: 'google',
    name: 'Cómo usa Google los datos de los sitios que usan sus servicios',
    url: 'https://policies.google.com/technologies/partner-sites',
    status: 'Encargado del tratamiento',
    about: 'Explica qué hace Google con los datos de Google Analytics.',
  },
];

/**
 * Rights of the visitor. `chile` = Ley 19.628 (today), `nueva` = Ley 21.719 (from 15-oct-2027),
 * `rgpd` = article of the GDPR. Each one says what it means in plain words.
 */
export const RIGHTS = [
  {
    id: 'informacion',
    name: 'Información',
    what: 'Saber qué datos se tratan, para qué, dónde y por cuánto tiempo.',
    chile: true,
    nueva: true,
    rgpd: 'arts. 13-14',
  },
  { id: 'acceso', name: 'Acceso', what: 'Pedir una copia de los datos de tus visitas.', chile: true, nueva: true, rgpd: 'art. 15' },
  { id: 'rectificacion', name: 'Rectificación', what: 'Corregir datos inexactos.', chile: true, nueva: true, rgpd: 'art. 16' },
  { id: 'supresion', name: 'Cancelación o supresión', what: 'Pedir que se borren tus datos.', chile: true, nueva: true, rgpd: 'art. 17' },
  {
    id: 'bloqueo',
    name: 'Bloqueo o limitación',
    what: 'Pedir que se dejen de usar mientras se revisa tu caso.',
    chile: true,
    nueva: true,
    rgpd: 'art. 18',
  },
  { id: 'oposicion', name: 'Oposición', what: 'Negarte a que se usen tus datos para un fin.', chile: false, nueva: true, rgpd: 'art. 21' },
  {
    id: 'portabilidad',
    name: 'Portabilidad',
    what: 'Recibir tus datos en un formato que puedas llevar a otro lado.',
    chile: false,
    nueva: true,
    rgpd: 'art. 20',
  },
  {
    id: 'retiro',
    name: 'Retirar tu consentimiento',
    what: 'Cambiar de opinión cuando quieras, sin dar razones.',
    chile: true,
    nueva: true,
    rgpd: 'art. 7.3',
  },
  {
    id: 'reclamo',
    name: 'Reclamar ante una autoridad',
    what: 'Si no recibes respuesta o no estás de acuerdo.',
    chile: 'Tribunales (art. 16)',
    nueva: 'Agencia de Protección de Datos Personales',
    rgpd: 'Autoridad de tu país (art. 77)',
  },
];
