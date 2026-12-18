// "Línea de tiempo de la protección de datos personales en Chile" (spec 10). Static HTML written at
// build time: every milestone is a <details> card, so it works with the keyboard, with a screen
// reader and with JavaScript off, and the CSP stays default-src 'self'. The page never says "hoy":
// the HTML is fixed at build time, so it says "situación al <día del build>".
import { author, breadcrumb, headTags, longDate } from './blog.js';
import { HISTORY_LAWS, LAWS, LEY_21719_VIGENCIA, TIMELINE, TIMELINE_VERIFIED_AT, isLey21719, itemStartMs, timelineState } from './legal.js';
import { escapeHtml } from './privacy.js';
import { BLOG_DIR, PRIVACY_DIR, TIMELINE_DIR, absolute, fileOf, relative } from './routes.js';
import { SITE_URL } from './site.js';
import { versionFooter } from './version.js';

export const TIMELINE_URL = absolute(TIMELINE_DIR);
export const TIMELINE_PATH = fileOf(TIMELINE_DIR);
export const TIMELINE_TITLE = 'Línea de tiempo de la protección de datos personales en Chile (1999–2028)';
export const TIMELINE_DESCRIPTION = `De la Ley 19.628 (1999) a la Ley 21.719, que rige desde el ${longDate(LEY_21719_VIGENCIA)}: cada promulgación, publicación, entrada en vigencia y plazo legal, con su fuente en la Biblioteca del Congreso Nacional.`;
export const SOURCE_NOTE =
  'Fuente: Biblioteca del Congreso Nacional de Chile (licencia CC BY-SA 3.0 Chile). Resumen no oficial: el texto válido es el publicado en bcn.cl. No es asesoría legal.';

/** What each state shows next to the date. A deadline that passed is never shown as met. */
export const STATE_LABELS = {
  hecho: '',
  fecha: 'Fecha futura',
  plazo: 'Plazo futuro',
  'en-curso': 'En curso',
  vencido: 'Plazo vencido: cumplimiento no verificado',
};

const lawOf = (id) => [...LAWS, ...HISTORY_LAWS].find((law) => law.id === id);
const HOME = relative(TIMELINE_DIR, '');

/** The date line of a milestone: a day, a period or an "at the latest" deadline. */
export function dateLabel(item) {
  if (item.desde) return `Del ${longDate(item.desde)} al ${longDate(item.fecha)}`;
  if (item.limite === 'a-mas-tardar') return `A más tardar el ${longDate(item.fecha)}`;
  return longDate(item.fecha);
}

function card(item, now) {
  const state = timelineState(item, now);
  const law = lawOf(item.norma);
  const label = STATE_LABELS[state];
  const dates = item.fechas
    ? `<p class="muted">${item.fechas.map(([name, iso]) => `${name}: <time datetime="${iso}">${longDate(iso)}</time>`).join(' · ')}</p>`
    : '';
  const article = item.articulo ? ` (${escapeHtml(item.articulo)})` : '';
  return `<li class="hito hito-${state}" id="${item.id}" data-testid="hito" data-state="${state}">
<details>
<summary><span class="hito-fecha"><time datetime="${item.fecha}">${escapeHtml(dateLabel(item))}</time></span><span class="hito-tipo">${escapeHtml(item.tipo)}</span>${label ? `<span class="hito-estado">${escapeHtml(label)}</span>` : ''}<span class="hito-titulo">${escapeHtml(item.titulo)}</span></summary>
<div class="hito-detalle">
<p>${escapeHtml(item.resumen)}</p>
<p><strong>Para ti en este sitio:</strong> ${escapeHtml(item.paraTi)}</p>
${dates}<p class="muted"><a href="${escapeHtml(law.url)}" target="_blank" rel="noopener noreferrer">Texto en la Biblioteca del Congreso Nacional: ${escapeHtml(law.name)}${article}</a> · resumen no oficial</p>
</div>
</details>
</li>`;
}

/** The "situación al" card: which law rules on the build day. */
function nowCard(now) {
  const day = new Date(now).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Santiago' });
  const text = isLey21719(now)
    ? 'Rige la Ley 21.719, con los derechos de acceso, rectificación, supresión, oposición, portabilidad y bloqueo.'
    : `Rige la Ley 19.628. La Ley 21.719 todavía no está vigente: empieza a regir el ${longDate(LEY_21719_VIGENCIA)}.`;
  return `<li class="hito hito-hoy" id="situacion" data-testid="hito-hoy">
<details open>
<summary><span class="hito-fecha">${escapeHtml(day)}</span><span class="hito-tipo">Situación al generar esta página</span><span class="hito-titulo">${isLey21719(now) ? 'Rige la Ley 21.719' : 'Rige la Ley 19.628'}</span></summary>
<div class="hito-detalle"><p>${escapeHtml(text)}</p></div>
</details>
</li>`;
}

/** The milestones with the "situación al" card in its place: after everything that already started. */
export function timelineItems(now = Date.now()) {
  const cut = TIMELINE.findIndex((item) => itemStartMs(item) > now);
  const at = cut === -1 ? TIMELINE.length : cut;
  return [...TIMELINE.slice(0, at).map((i) => card(i, now)), nowCard(now), ...TIMELINE.slice(at).map((i) => card(i, now))];
}

export function buildTimelineJsonLd(profile) {
  const laws = [...new Set(TIMELINE.map((i) => i.norma))].map(lawOf);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': TIMELINE_URL,
        url: TIMELINE_URL,
        mainEntityOfPage: TIMELINE_URL,
        headline: TIMELINE_TITLE,
        description: TIMELINE_DESCRIPTION,
        datePublished: '2026-12-17',
        dateModified: TIMELINE_VERIFIED_AT,
        inLanguage: 'es-CL',
        author: author(profile),
        isPartOf: { '@id': `${SITE_URL}#sitio` },
        image: `${SITE_URL}og.png`,
        about: ['Protección de datos personales', 'Ley 19.628', 'Ley 21.719'],
        citation: laws.map((law) => ({ '@type': 'Legislation', name: law.name, url: law.url })),
      },
      {
        '@type': 'ItemList',
        '@id': `${TIMELINE_URL}#hitos`,
        name: 'Hitos de la protección de datos personales en Chile',
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        numberOfItems: TIMELINE.length,
        itemListElement: TIMELINE.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: `${dateLabel(item)}: ${item.titulo}`,
          url: `${TIMELINE_URL}#${item.id}`,
        })),
      },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Privacidad y términos', absolute(PRIVACY_DIR)],
        ['Línea de tiempo', TIMELINE_URL],
      ]),
    ],
  };
}

export function buildTimelineHtml(profile, now = Date.now()) {
  const laws = [...new Set(TIMELINE.map((i) => i.norma))].map(lawOf);
  return `<main class="content legal timeline-page" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${HOME}">Portafolio</a> / <a href="${relative(TIMELINE_DIR, PRIVACY_DIR)}">Privacidad</a> / <span aria-current="page">Línea de tiempo</span></nav>
<header>
<h1>Línea de tiempo de la protección de datos personales en Chile</h1>
<p class="lead">De la Ley 19.628 (1999) a la Ley 21.719, que rige desde el ${longDate(LEY_21719_VIGENCIA)}. Toca cada hito para ver qué cambió y qué significa para ti en este sitio.</p>
<p class="muted" data-testid="verificado">Fechas verificadas contra los textos de la Biblioteca del Congreso Nacional el <time datetime="${TIMELINE_VERIFIED_AT}">${longDate(TIMELINE_VERIFIED_AT)}</time> · resumen no oficial · por ${escapeHtml(profile.name)}</p>
<ul class="timeline-legend" aria-label="Leyenda">
<li><span class="punto punto-hecho" aria-hidden="true"></span>Hecho</li>
<li><span class="punto punto-fecha" aria-hidden="true"></span>Fecha fijada por la ley</li>
<li><span class="punto punto-plazo" aria-hidden="true"></span>Plazo legal (no se verifica su cumplimiento)</li>
<li><span class="punto punto-hoy" aria-hidden="true"></span>Situación al generar la página</li>
</ul>
</header>
<ol class="hitos" aria-label="Hitos, del más antiguo al más reciente">
${timelineItems(now).join('\n')}
</ol>
<section id="como-leer"><h2>Cómo leer esta línea de tiempo</h2>
<ul>
<li><strong>Promulgación:</strong> el Presidente de la República firma la ley.</li>
<li><strong>Publicación:</strong> la ley aparece en el Diario Oficial y pasa a ser conocida por todos.</li>
<li><strong>Entrada en vigencia:</strong> el día en que la ley empieza a aplicarse. Puede ser muy posterior a la publicación: la Ley 21.719 se publicó en 2024 y rige desde 2027.</li>
<li><strong>Plazo legal:</strong> algo que la ley ordena hacer antes de una fecha. Esta página no afirma que se haya cumplido: cuando la fecha pasa, lo marca como "plazo vencido: cumplimiento no verificado".</li>
</ul></section>
<section id="fuentes"><h2>Fuentes</h2>
<ul class="laws">
${laws.map((law) => `<li><a href="${escapeHtml(law.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(law.name)}</a></li>`).join('\n')}
</ul>
<p class="muted">${SOURCE_NOTE}</p></section>
<footer class="muted"><a href="${relative(TIMELINE_DIR, PRIVACY_DIR)}">Privacidad y términos</a> · <a href="${relative(TIMELINE_DIR, BLOG_DIR)}">Blog</a> · <a href="${HOME}">Volver al portafolio</a> · ${versionFooter(TIMELINE_DIR)}</footer>
</main>`;
}

/** Everything prerender needs to write proteccion-de-datos/linea-de-tiempo/index.html. */
export function buildTimelinePage(profile, now = Date.now()) {
  return {
    title: `${TIMELINE_TITLE} · ${profile.name}`,
    head: headTags({
      url: TIMELINE_URL,
      title: TIMELINE_TITLE,
      description: TIMELINE_DESCRIPTION,
      type: 'article',
      jsonLd: buildTimelineJsonLd(profile),
    }),
    html: buildTimelineHtml(profile, now),
  };
}
