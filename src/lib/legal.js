// Legal data of the site (spec 07): one source for the law dates, the official links and the
// response time. If Ley 21.719 is postponed again, change LEY_21719_VIGENCIA in a fix-* PR.

/** Ley 21.719 takes effect on this day (Ley 21.855, Diario Oficial 23-nov-2026), Santiago time. */
export const LEY_21719_VIGENCIA = '2027-10-15';
export const VIGENCIA_MS = Date.parse(`${LEY_21719_VIGENCIA}T00:00:00-03:00`);

/** Days to answer a rights request: art. 16 of Ley 19.628 (in force), the strictest of the three. */
export const RESPONSE_BUSINESS_DAYS = 2;
export const CONSENT_DAYS = 30;
export const CONTACT_EMAIL = 'manuelmendozatapia02@gmail.com';
export const NOTICE_VERSION = '2.1';
export const NOTICE_DATE = '2026-12-22';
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

/** Other rules that appear only in the law timeline (spec 10), not in the privacy page's list. */
export const HISTORY_LAWS = [
  {
    id: 'ley-21504',
    name: 'Ley 21.504, que prohíbe informar deudas de salud',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1184083',
    status: 'Vigente desde el 9 de mayo de 2023',
    about: 'Modifica el artículo 17 de la Ley 19.628.',
  },
];

/**
 * Rules a blog post can say it is about (spec 16): its JSON-LD `about` lists them as Legislation, so their
 * dates live here and not in the post. `date` is the Diario Oficial publication.
 */
export const BLOG_LEGISLATION = {
  'ley-21719': {
    name: 'Ley 21.719, de protección de datos personales',
    identifier: 'Ley N.º 21.719',
    date: '2024-12-13',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209272',
  },
  'ley-21663': {
    name: 'Ley 21.663, Marco de Ciberseguridad',
    identifier: 'Ley N.º 21.663',
    date: '2024-04-08',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=1202434',
  },
};

/** Every official link the site cites: the monthly check (scripts/legal-check.js) tries them all. */
export const LEGAL_LINKS = [...LAWS, ...HISTORY_LAWS];

/** Day the timeline's dates were last checked against the BCN texts (spec 10). */
export const TIMELINE_VERIFIED_AT = '2026-12-17';

/**
 * Law timeline of spec 10, oldest first, taken from the BCN texts of each rule. `estado`:
 * - `hecho`: it already happened;
 * - `fecha`: a day or period the law fixes; it shows as done once it passes;
 * - `plazo`: something someone must do by then; once it passes it never shows as done, only as
 *   "plazo vencido: cumplimiento no verificado", because the site doesn't check it.
 * `fecha` is the day (or the last day of the period that starts on `desde`). Texts are summaries in
 * plain words, not the law's text, and must not depend on today (the page is static).
 */
export const TIMELINE = [
  {
    id: 'ley-19628',
    fechas: [
      ['Promulgación', '1999-08-18'],
      ['Publicación', '1999-08-28'],
    ],
    fecha: '1999-08-28',
    estado: 'hecho',
    tipo: 'Promulgación y publicación',
    titulo: 'Ley 19.628, sobre protección de la vida privada',
    resumen:
      'Primera ley chilena de datos personales. Exige consentimiento expreso e informado para tratar datos (art. 4) y da derecho a información, modificación, cancelación y bloqueo (art. 12).',
    paraTi: 'Es la ley que rige este sitio hasta el 14 de octubre de 2027.',
    norma: 'ley-19628',
    articulo: 'arts. 4 y 12',
  },
  {
    id: 'ley-21504',
    fechas: [
      ['Promulgación', '2022-11-04'],
      ['Publicación', '2022-11-10'],
    ],
    fecha: '2022-11-10',
    estado: 'hecho',
    tipo: 'Promulgación y publicación',
    titulo: 'Ley 21.504, deudas de salud',
    resumen:
      'Modifica el artículo 17 de la Ley 19.628: prohíbe informar en los registros de deudores las deudas contraídas para financiar atenciones de salud.',
    paraTi: 'No aplica a este sitio: no trata deudas ni datos de salud.',
    norma: 'ley-21504',
    articulo: 'artículo único',
  },
  {
    id: 'ley-21504-vigencia',
    fecha: '2023-05-09',
    estado: 'hecho',
    tipo: 'Entrada en vigencia',
    titulo: 'Rige la Ley 21.504',
    resumen:
      'Rige 180 días después de su publicación. Desde ese día corre la versión de la Ley 19.628 que se aplica hasta el 14 de octubre de 2027.',
    paraTi: 'Es la versión de la ley que se aplica a este sitio hasta esa fecha.',
    norma: 'ley-21504',
    articulo: 'artículo transitorio',
  },
  {
    id: 'ley-21719',
    fechas: [
      ['Promulgación', '2024-11-25'],
      ['Publicación', '2024-12-13'],
    ],
    fecha: '2024-12-13',
    estado: 'hecho',
    tipo: 'Promulgación y publicación',
    titulo: 'Ley 21.719, de protección de datos personales',
    resumen:
      'Reforma la Ley 19.628: reconoce los derechos de acceso, rectificación, supresión, oposición, portabilidad y bloqueo (art. 4), exige un consentimiento libre, informado, específico, previo e inequívoco (art. 12) y crea la Agencia de Protección de Datos Personales (art. 30).',
    paraTi: 'Este sitio ya prepara sus avisos para el día en que empiece a regir.',
    norma: 'ley-21719',
    articulo: 'arts. 4, 12 y 30',
  },
  {
    id: 'ley-21855',
    fechas: [
      ['Promulgación', '2026-11-19'],
      ['Publicación', '2026-11-23'],
    ],
    fecha: '2026-11-23',
    estado: 'hecho',
    tipo: 'Promulgación y publicación',
    titulo: 'Ley 21.855 posterga la Ley 21.719',
    resumen:
      'La Ley 21.719 iba a regir el primer día del mes 24 después de su publicación. Esta ley fija esa fecha en el 15 de octubre de 2027 y lleva a cinco los consejeros de la Agencia.',
    paraTi: 'Por eso la fecha clave de este sitio es el 15 de octubre de 2027.',
    norma: 'ley-21855',
    articulo: 'artículo único',
  },
  {
    id: 'consejo-agencia',
    fecha: '2027-01-15',
    limite: 'a-mas-tardar',
    estado: 'plazo',
    tipo: 'Plazo legal',
    titulo: 'Designación del Consejo de la Agencia',
    resumen:
      'La primera designación de los consejeros de la Agencia debe hacerse, a más tardar, nueve meses antes de que rija la Ley 21.719.',
    paraTi: 'Sin efecto directo en este sitio.',
    norma: 'ley-21719',
    articulo: 'art. cuarto transitorio',
  },
  {
    id: 'registro-bancos',
    desde: '2027-08-16',
    fecha: '2027-10-14',
    estado: 'plazo',
    tipo: 'Plazo legal',
    titulo: 'Se elimina el registro de bancos de datos',
    resumen:
      'Dentro de los sesenta días anteriores a la vigencia, el Servicio de Registro Civil debe eliminar el registro de bancos de datos personales de la Ley 19.628.',
    paraTi: 'Sin efecto directo en este sitio.',
    norma: 'ley-21719',
    articulo: 'art. tercero transitorio',
  },
  {
    id: 'fin-19628',
    fecha: '2027-10-14',
    estado: 'fecha',
    tipo: 'Fin de vigencia',
    titulo: 'Termina la versión actual de la Ley 19.628',
    resumen: 'Último día de la versión de la Ley 19.628 que rige desde el 9 de mayo de 2023.',
    paraTi: 'Hasta este día tus derechos son información, modificación, cancelación y bloqueo.',
    norma: 'ley-19628',
  },
  {
    id: 'vigencia-21719',
    fecha: '2027-10-15',
    estado: 'fecha',
    tipo: 'Entrada en vigencia',
    titulo: 'Rige la Ley 21.719',
    resumen:
      'Empiezan los seis derechos, la respuesta en un máximo de treinta días corridos (art. 11) y el reclamo ante la Agencia de Protección de Datos Personales (art. 41).',
    paraTi: 'Ese día el aviso de cookies de este sitio vuelve a pedir tu consentimiento con el texto nuevo.',
    norma: 'ley-21719',
    articulo: 'art. primero transitorio',
  },
  {
    id: 'primer-ano-agencia',
    desde: '2027-10-15',
    fecha: '2028-10-14',
    estado: 'fecha',
    tipo: 'Período legal',
    titulo: 'Primer año de la Agencia',
    resumen:
      'Durante los primeros doce meses de vigencia, a las empresas de menor tamaño la Agencia puede aplicarles una amonestación por escrito en lugar de una multa.',
    paraTi: 'Se aplica a empresas de menor tamaño; este sitio es de una persona natural.',
    norma: 'ley-21719',
    articulo: 'art. sexto transitorio',
  },
];

/** Start and end of a timeline item, in Santiago time (the end is the last second of its day). */
export const itemStartMs = (item) => Date.parse(`${item.desde ?? item.fecha}T00:00:00-03:00`);
export const itemEndMs = (item) => Date.parse(`${item.fecha}T23:59:59-03:00`);

/**
 * State of an item on a given day: `hecho`, `fecha`, `plazo`, `en-curso` (a period or a deadline window
 * that already started) or `vencido` (a deadline that passed: the site doesn't verify it was met).
 */
export function timelineState(item, now = Date.now()) {
  if (item.estado === 'hecho') return 'hecho';
  if (now > itemEndMs(item)) return item.estado === 'plazo' ? 'vencido' : 'hecho';
  if (item.desde && now >= itemStartMs(item)) return 'en-curso';
  return item.estado;
}
