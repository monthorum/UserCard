// "Privacidad y términos de uso" page (spec 07). Static HTML written at build time by
// scripts/prerender.js: it needs no JavaScript, so it can be read by anyone and by any crawler.
import { GA_ID } from './analytics.js';
import {
  CONSENT_DAYS,
  CONTACT_EMAIL,
  LAWS,
  LEY_21719_VIGENCIA,
  NOTICE_DATE,
  NOTICE_VERSION,
  REPO_URL,
  RESPONSE_BUSINESS_DAYS,
  RIGHTS,
} from './legal.js';
import { LEGACY_PRIVACY_PATH, PRIVACY_DIR, TIMELINE_DIR, absolute, fileOf, relative } from './routes.js';
import { SITE_URL } from './site.js';
import { versionFooter } from './version.js';

/** The page lives in privacidad/ (spec 10); privacidad.html is a redirect to it. */
export const PRIVACY_PATH = fileOf(PRIVACY_DIR);
export const PRIVACY_URL_ABS = absolute(PRIVACY_DIR);
export const PRIVACY_REDIRECT = [LEGACY_PRIVACY_PATH, PRIVACY_DIR];
const HOME = relative(PRIVACY_DIR, '');
export const PRIVACY_TITLE = 'Privacidad y términos de uso · Manuel Mendoza Tapia';
export const PRIVACY_DESCRIPTION =
  'Qué datos trata el portafolio de Manuel Mendoza Tapia, dónde, por cuánto tiempo y cómo ejercer tus derechos de acceso, rectificación, supresión, oposición, portabilidad y bloqueo.';

const GA_SUFFIX = GA_ID.replace(/^G-/, '');

export const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const external = (url, text) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`;
const mark = (value) => (value === true ? '✓' : value === false ? '—' : escapeHtml(value));
const lawUrl = (id) => LAWS.find((law) => law.id === id).url;

const longDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

/** Questions that answer engines can quote (FAQPage). Each answer starts with the direct answer. */
export function buildPrivacyFaq() {
  return [
    {
      question: '¿Qué datos recoge este sitio?',
      answer:
        'Solo si aceptas la analítica: visitas anónimas de Google Analytics (páginas vistas, país aproximado, de dónde llegaste y qué botones usaste). Nunca tu nombre, tu correo ni lo que escribes.',
    },
    {
      question: '¿Cómo ejerzo mis derechos?',
      answer: `Escribe a ${CONTACT_EMAIL} con el asunto "Derechos de datos". Es gratis y la respuesta llega en un máximo de ${RESPONSE_BUSINESS_DAYS} días hábiles. Para retirar tu consentimiento al instante usa "Preferencias de cookies" al pie del portafolio.`,
    },
    {
      question: '¿Dónde se procesan mis datos?',
      answer:
        'En servidores de Google, que actúa como encargado del tratamiento y puede procesarlos fuera de Chile, incluido EE. UU. No se venden ni se usan para publicidad.',
    },
    {
      question: '¿Qué ley aplica?',
      answer: `En Chile rige hoy la Ley 19.628; desde el ${longDate(LEY_21719_VIGENCIA)} regirá la Ley 21.719. Para visitas desde la Unión Europea aplica además el RGPD.`,
    },
    {
      question: '¿Cuánto duran las cookies?',
      answer: `Las de Google Analytics duran hasta que cierras el navegador. Tu elección se guarda ${CONSENT_DAYS} días en el almacenamiento local, y nunca más allá de la fecha de la nueva ley.`,
    },
  ];
}

export function buildPrivacyJsonLd(profile) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': PRIVACY_URL_ABS,
        url: PRIVACY_URL_ABS,
        name: PRIVACY_TITLE,
        description: PRIVACY_DESCRIPTION,
        inLanguage: 'es-CL',
        dateModified: NOTICE_DATE,
        version: NOTICE_VERSION,
        about: { '@type': 'Thing', name: 'Protección de datos personales' },
        isPartOf: { '@id': `${SITE_URL}#sitio` },
        author: { '@id': `${SITE_URL}#manuel`, '@type': 'Person', name: profile.name },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Portafolio', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Privacidad y términos', item: PRIVACY_URL_ABS },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${PRIVACY_URL_ABS}#preguntas`,
        mainEntity: buildPrivacyFaq().map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}

export function buildPrivacyHead(profile) {
  const jsonLd = JSON.stringify(buildPrivacyJsonLd(profile)).replace(/</g, '\\u003c');
  const meta = [
    ['name', 'description', PRIVACY_DESCRIPTION],
    ['name', 'robots', 'index, follow'],
    ['property', 'og:type', 'website'],
    ['property', 'og:url', PRIVACY_URL_ABS],
    ['property', 'og:title', PRIVACY_TITLE],
    ['property', 'og:description', PRIVACY_DESCRIPTION],
    ['property', 'og:locale', 'es_CL'],
  ];
  return [
    `<link rel="canonical" href="${PRIVACY_URL_ABS}" />`,
    `<link rel="alternate" hreflang="es-CL" href="${PRIVACY_URL_ABS}" />`,
    `<link rel="alternate" hreflang="en" href="${PRIVACY_URL_ABS}#english" />`,
    ...meta.map(([key, name, content]) => `<meta ${key}="${name}" content="${escapeHtml(content)}" />`),
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');
}

function rightsTable() {
  const rows = RIGHTS.map(
    (right) =>
      `<tr id="derecho-${right.id}"><th scope="row">${escapeHtml(right.name)}</th><td>${escapeHtml(right.what)}</td><td>${mark(right.chile)}</td><td>${mark(right.nueva)}</td><td>${mark(right.rgpd)}</td></tr>`,
  ).join('\n');
  return `<div class="table-wrap"><table>
<caption>Tus derechos según cada norma</caption>
<thead><tr><th scope="col">Derecho</th><th scope="col">Qué significa</th><th scope="col">${external(lawUrl('ley-19628'), 'Ley 19.628')} (hoy)</th><th scope="col">${external(lawUrl('ley-21719'), 'Ley 21.719')} (desde oct-2027)</th><th scope="col">${external(lawUrl('rgpd'), 'RGPD')} (UE)</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>`;
}

function cookiesTable() {
  const rows = [
    [
      'cc_cookie',
      'Necesaria',
      `${CONSENT_DAYS} días (nunca después del ${longDate(LEY_21719_VIGENCIA)})`,
      'Almacenamiento local del navegador',
      'Recordar tu elección. No viaja a ningún servidor.',
    ],
    ['_ga', 'Analítica', 'Hasta cerrar el navegador', 'Cookie Secure, SameSite=Strict', 'Distinguir visitas con un número al azar.'],
    [`_ga_${GA_SUFFIX}`, 'Analítica', 'Hasta cerrar el navegador', 'Cookie Secure, SameSite=Strict', 'Mantener la sesión de la visita.'],
  ]
    .map(
      (cells) =>
        `<tr>${cells.map((cell, i) => (i === 0 ? `<th scope="row"><code>${escapeHtml(cell)}</code></th>` : `<td>${escapeHtml(cell)}</td>`)).join('')}</tr>`,
    )
    .join('\n');
  return `<div class="table-wrap"><table>
<caption>Qué se guarda en tu navegador</caption>
<thead><tr><th scope="col">Nombre</th><th scope="col">Categoría</th><th scope="col">Duración</th><th scope="col">Dónde y cómo</th><th scope="col">Para qué</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>`;
}

function lawsList() {
  return `<ul class="laws">
${LAWS.map((law) => `<li id="${law.id}">${external(law.url, law.name)}. <strong>${escapeHtml(law.status)}.</strong> ${escapeHtml(law.about)}</li>`).join('\n')}
</ul>`;
}

/** The page body (inside <div id="root">). */
export function buildPrivacyHtml(profile) {
  const ley = longDate(LEY_21719_VIGENCIA);
  return `<main class="content legal" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${HOME}">← Volver al portafolio</a></nav>
<header>
<h1>Privacidad y términos de uso</h1>
<p class="muted">Versión del aviso ${NOTICE_VERSION} · actualizada el <time datetime="${NOTICE_DATE}">${longDate(NOTICE_DATE)}</time> · <a href="${REPO_URL}/commits/main/src/lib/privacy.js" target="_blank" rel="noopener noreferrer">historial de cambios</a></p>
<p><strong>En corto:</strong> este portafolio solo mide visitas si tú lo aceptas, no guarda tu nombre ni tu correo, y puedes pedir acceso, corrección o eliminación de tus datos cuando quieras, gratis, con respuesta en un máximo de ${RESPONSE_BUSINESS_DAYS} días hábiles.</p>
<nav aria-label="En esta página"><ul class="toc">
<li><a href="#derechos">Tus derechos</a></li><li><a href="#ejercer">Cómo ejercerlos</a></li><li><a href="#datos">Qué datos se tratan</a></li><li><a href="#cookies">Cookies</a></li><li><a href="#donde">Dónde se procesan</a></li><li><a href="#chile">Chile</a></li><li><a href="#rgpd">Unión Europea</a></li><li><a href="#ee-uu">EE. UU.</a></li><li><a href="#normas">Normas</a></li><li><a href="#terminos">Términos de uso</a></li><li><a href="#english">English</a></li>
</ul></nav>
</header>

<section id="responsable"><h2>Quién es el responsable</h2>
<p>${escapeHtml(profile.name)}, persona natural, Santiago, Chile. Contacto: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p></section>

<section id="derechos"><h2>Tus derechos</h2>
<p>Tienes estos derechos sobre los datos de tus visitas. Ejercerlos es <strong>gratis</strong> y no necesitas dar razones.</p>
${rightsTable()}</section>

<section id="ejercer"><h2>Cómo ejercerlos</h2>
<ol>
<li><strong>Para dejar de ser medido al instante:</strong> abre "Preferencias de cookies" al pie del <a href="${HOME}">portafolio</a> y apaga la analítica. Se borran las cookies <code>_ga</code> de tu navegador.</li>
<li><strong>Para acceso, rectificación, supresión, bloqueo, oposición o portabilidad:</strong> escribe a <a href="mailto:${CONTACT_EMAIL}?subject=Derechos%20de%20datos">${CONTACT_EMAIL}</a> con el asunto "Derechos de datos". Indica qué derecho quieres ejercer y la fecha aproximada de tu visita: es lo único que se necesita para ubicar los datos, que son anónimos.</li>
<li><strong>Plazo:</strong> recibes respuesta en un máximo de ${RESPONSE_BUSINESS_DAYS} días hábiles (${external(lawUrl('ley-19628'), 'Ley 19.628, art. 16')}).</li>
<li><strong>Si no recibes respuesta o no estás de acuerdo:</strong> en Chile puedes recurrir a los tribunales (art. 16 de la Ley 19.628) y, desde el ${ley}, a la Agencia de Protección de Datos Personales. Desde la Unión Europea puedes reclamar ante la autoridad de protección de datos de tu país.</li>
</ol></section>

<section id="datos"><h2>Qué datos se tratan y para qué</h2>
<p><strong>Base legal:</strong> tu consentimiento (${external(lawUrl('ley-19628'), 'Ley 19.628, art. 4')}; ${external(lawUrl('rgpd'), 'RGPD, art. 6.1.a')}). Sin él, el sitio no carga Google Analytics ni envía nada a Google.</p>
<p>Si aceptas la analítica, Google Analytics 4 registra:</p>
<ul>
<li>visitas y páginas vistas, país y ciudad aproximados, tipo de dispositivo y de dónde llegaste (por ejemplo LinkedIn, Google o el QR);</li>
<li>estas acciones: <code>copiar_skills</code> (qué categoría y cuántas skills), <code>dar_vuelta_tarjeta</code> (qué lado), <code>contacto</code> (correo, LinkedIn o GitHub) y, en los certificados, <code>ver_certificado</code>, <code>dar_vuelta_certificado</code>, <code>ampliar_certificado</code> y <code>verificar_certificado</code> (cuál certificado, de qué tipo y qué lado).</li>
</ul>
<p>Los eventos llevan solo categorías y números: <strong>nunca tu nombre, tu correo ni lo que escribes</strong>. Google Analytics 4 no guarda direcciones IP. No se usa Google Signals, no hay publicidad y los datos no se venden.</p>
<p><strong>Conservación:</strong> Google Analytics borra los datos de cada visita a los 2 meses. <strong>Menores de edad:</strong> el portafolio está dirigido a reclutadores y equipos de trabajo, y no busca datos de menores.</p>
<p>El sitio respeta la señal <strong>Global Privacy Control</strong>: si tu navegador la envía, el aviso no aparece y la analítica queda apagada.</p></section>

<section id="cookies"><h2>Cookies y almacenamiento</h2>
${cookiesTable()}
<p>Las cookies de Google usan <code>Secure</code> (solo por HTTPS) y <code>SameSite=Strict</code> (no se envían desde otros sitios). No usan <code>HttpOnly</code> porque las crea un script en tu navegador, y los navegadores no permiten que un script cree cookies HttpOnly. Ninguna guarda datos personales: solo números al azar y tu elección.</p></section>

<section id="donde"><h2>Dónde se procesan tus datos</h2>
<p><strong>Google</strong> (Google Ireland Limited y Google LLC) actúa como <strong>encargado del tratamiento</strong>, según los Términos de Google Analytics y los Términos de Tratamiento de Datos de Google. Los datos pueden procesarse en servidores fuera de Chile, incluido EE. UU. Para las transferencias desde la Unión Europea, Google se acoge al Marco de Privacidad de Datos UE-EE. UU. y a cláusulas contractuales tipo. Más información: ${external(lawUrl('google'), 'cómo usa Google los datos')}.</p>
<p>El sitio se publica en GitHub Pages. GitHub puede registrar datos técnicos de cada visita (como la dirección IP) para operar y proteger su servicio, según su propia política de privacidad.</p></section>

<section id="chile"><h2>Si visitas desde Chile</h2>
<div class="regimen" data-desde="hoy"><h3>Hoy: Ley 19.628</h3>
<p>Rige la ${external(lawUrl('ley-19628'), 'Ley 19.628')}. El tratamiento requiere tu consentimiento expreso, y tienes derecho a información, acceso, rectificación, cancelación y bloqueo, con respuesta en ${RESPONSE_BUSINESS_DAYS} días hábiles.</p></div>
<div class="regimen" data-desde="${LEY_21719_VIGENCIA}"><h3>Desde el ${ley}: Ley 21.719</h3>
<p>Empieza a regir la ${external(lawUrl('ley-21719'), 'Ley 21.719')}, postergada por la ${external(lawUrl('ley-21855'), 'Ley 21.855')}. Suma los derechos de oposición y portabilidad, y crea la Agencia de Protección de Datos Personales. Ese día el aviso de cookies vuelve a pedir tu consentimiento con el nuevo texto.</p></div>
<p><a href="${relative(PRIVACY_DIR, TIMELINE_DIR)}" data-testid="timeline-link">Ver la línea de tiempo de estas leyes, desde 1999 →</a></p></section>

<section id="rgpd"><h2>Si visitas desde la Unión Europea o el EEE</h2>
<p>Aplica el ${external(lawUrl('rgpd'), 'Reglamento General de Protección de Datos')} (${external(lawUrl('rgpd-articulos'), 'versión por artículo')}), porque Google Analytics mide visitas desde la Unión (art. 3.2.b). Tienes los derechos de los artículos 15 a 21, puedes retirar tu consentimiento cuando quieras (art. 7.3) y puedes reclamar ante la autoridad de control de tu país (art. 77).</p></section>

<section id="ee-uu"><h2>Si visitas desde Estados Unidos</h2>
<p>No existe una ley federal general de privacidad. La ${external(lawUrl('ccpa'), 'ley de California (CCPA/CPRA)')} no aplica a este portafolio: cubre a empresas con fines de lucro que superan ciertos umbrales de ingresos o de volumen de datos. Aun así, tienes los mismos derechos que se describen arriba, y el sitio respeta Global Privacy Control.</p></section>

<section id="normas"><h2>Normas que protegen tus datos</h2>
<p>Enlaces a los textos oficiales, para que puedas informarte directamente:</p>
${lawsList()}</section>

<section id="gobernanza"><h2>Gobernanza y transparencia</h2>
<ul>
<li>El ${external(`${REPO_URL}/blob/main/docs/gobernanza-datos.md`, 'registro de actividades de tratamiento')} es público y se revisa cada seis meses.</li>
<li>Si ocurre un incidente de seguridad que afecte datos, el ${external(`${REPO_URL}/blob/main/SECURITY.md`, 'procedimiento de incidentes')} indica cómo se contiene y a quién se avisa.</li>
<li>El código del sitio es público. Si encuentras un problema de seguridad, repórtalo de forma privada desde la ${external(`${REPO_URL}/security`, 'pestaña de seguridad del repositorio')}.</li>
</ul></section>

<section id="terminos"><h2>Términos de uso</h2>
<ol>
<li><strong>Qué es este sitio.</strong> Un portafolio profesional personal, sin fines de lucro.</li>
<li><strong>Contenido personal.</strong> Los datos, la foto, el CV y los textos de ${escapeHtml(profile.name)} le pertenecen y no están cubiertos por la licencia del código.</li>
<li><strong>Código abierto.</strong> El código está bajo ${external(`${REPO_URL}/blob/main/LICENSE`, 'licencia MIT')}, con ${external(`${REPO_URL}/blob/main/CREDITS.md`, 'créditos')} a sus autores originales. Quien adapte el proyecto pasa a ser responsable de los datos de su propio sitio: debe cambiar el ID de Google Analytics, el responsable y el contacto.</li>
<li><strong>Sin garantías.</strong> El sitio se entrega "tal cual". Se procura que la información sea correcta, pero no se garantiza que esté libre de errores.</li>
<li><strong>Enlaces externos.</strong> Los sitios enlazados (LinkedIn, GitHub, normas oficiales) se rigen por sus propios términos.</li>
<li><strong>Ley aplicable.</strong> Estos términos se rigen por las leyes de Chile.</li>
<li><strong>Cambios.</strong> Cada cambio actualiza la versión y la fecha de esta página, y queda en el historial público.</li>
</ol></section>

<section id="english" lang="en"><h2>English summary</h2>
<p>This personal portfolio only measures visits with Google Analytics if you accept it. It never stores your name, email or what you type. Google cookies are session cookies (Secure, SameSite=Strict), your choice is kept for ${CONSENT_DAYS} days in your browser's local storage, and Global Privacy Control is respected. Google acts as processor and may process data outside Chile, including the US. You have the rights of access, rectification, erasure, restriction, objection and portability (Chilean Law 19.628 today, Law 21.719 from ${LEY_21719_VIGENCIA}; GDPR for visitors from the EU). To exercise them, email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>: it is free and you will get an answer within ${RESPONSE_BUSINESS_DAYS} business days.</p></section>

<section id="preguntas"><h2>Preguntas frecuentes</h2>
<dl>
${buildPrivacyFaq()
  .map(({ question, answer }) => `<dt>${escapeHtml(question)}</dt><dd>${escapeHtml(answer)}</dd>`)
  .join('\n')}
</dl></section>

<footer class="muted"><a href="${HOME}">Volver al portafolio</a> · <a href="${relative(PRIVACY_DIR, TIMELINE_DIR)}">Línea de tiempo de estas leyes</a> · ${versionFooter(PRIVACY_DIR)}</footer>
</main>`;
}

/** Everything prerender needs to write privacidad/index.html. */
export function buildPrivacyPage(profile) {
  return { title: PRIVACY_TITLE, head: buildPrivacyHead(profile), html: buildPrivacyHtml(profile) };
}
