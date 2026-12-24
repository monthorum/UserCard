// QA research blog (spec 08). Posts are Markdown files in content/investigacion/ with a YAML
// frontmatter; this module validates them, turns them into HTML and builds the static pages. It runs
// only at build time (prerender), so marked and yaml never reach the browser.
import { Marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import { escapeHtml } from './privacy.js';
import { comicText, comicView, validateComic } from './blogComic.js';
import { makeFigureRenderer } from './blogFigures.js';
import { readingMinutes, renderVisual, validateVisual, visualText } from './blogVisual.js';
import { BLOG_LEGISLATION, REPO_URL } from './legal.js';
import { BLOG_DIR, PRIVACY_DIR, TIMELINE_DIR, absolute, fileOf, postDir, relative, tagDir } from './routes.js';
import { SITE_URL } from './site.js';
import { versionFooter } from './version.js';

export { BLOG_DIR, postDir, tagDir };
export const BLOG_URL = absolute(BLOG_DIR);
export const BLOG_TITLE = 'Blog de investigación QA · Manuel Mendoza Tapia';
export const BLOG_PURPOSE = 'Notas de un QA para equipos de software: técnicas ISTQB, casos reales y cómo aplicarlas con IA.';
export const AI_NOTE = 'Elaborado con apoyo de IA y revisado por el autor.';

/** Words that make a failure or a task sound trivial: the blog never uses them (spec 08, tone). */
export const BANNED_WORDS = ['simple', 'simples', 'fácil', 'fáciles', 'obvio', 'obvia', 'tonto', 'tonta'];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REQUIRED = ['slug', 'title', 'description', 'date', 'tags', 'aiAssisted', 'sources'];
/** Spec 16: a post in open review shows a notice, stays out of llms.txt and invites corrections. */
export const REVIEW_STATES = ['abierta', 'validada'];
/** Days the author commits to review each reported error (shown in the notice). */
export const REVIEW_DAYS = 7;
const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** Splits a post into its frontmatter (parsed) and its Markdown body. */
export function parsePost(raw, file) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: falta el frontmatter entre líneas ---`);
  return { meta: parseYaml(match[1]) ?? {}, body: match[2].trim(), file };
}

/** Every problem of a post's frontmatter and text, in Spanish; empty when it is valid. */
export function validatePost({ meta, body, file }) {
  const errors = REQUIRED.filter((key) => meta[key] === undefined).map((key) => `${file}: falta "${key}"`);
  if (meta.slug !== undefined && !SLUG.test(meta.slug)) errors.push(`${file}: el slug "${meta.slug}" debe ser minúsculas-con-guiones`);
  if (meta.date !== undefined && (!DATE.test(meta.date) || Number.isNaN(Date.parse(meta.date))))
    errors.push(`${file}: la fecha "${meta.date}" debe ser AAAA-MM-DD`);
  if (meta.tags !== undefined && (!Array.isArray(meta.tags) || meta.tags.length === 0 || !meta.tags.every((t) => SLUG.test(t))))
    errors.push(`${file}: "tags" debe ser una lista de etiquetas en minúsculas-con-guiones`);
  if (meta.aiAssisted !== undefined && typeof meta.aiAssisted !== 'boolean') errors.push(`${file}: "aiAssisted" debe ser true o false`);
  if (meta.sources !== undefined) {
    const ok =
      Array.isArray(meta.sources) && meta.sources.length > 0 && meta.sources.every((s) => s?.title && /^https?:\/\//.test(s?.url ?? ''));
    if (!ok) errors.push(`${file}: "sources" debe tener al menos una fuente con title y url`);
  }
  errors.push(...validateReview(meta, file));
  const visualErrors = meta.visual === undefined ? [] : validateVisual(meta.visual, file);
  errors.push(...visualErrors);
  const comicErrors = validateComic(meta, file);
  errors.push(...comicErrors);
  const shownText = meta.visual !== undefined && visualErrors.length === 0 ? visualText(meta.visual) : '';
  const faqText = Array.isArray(meta.faq) ? meta.faq.map((f) => `${f?.q ?? ''} ${f?.a ?? ''}`).join(' ') : '';
  const text =
    `${meta.title ?? ''} ${meta.description ?? ''} ${faqText} ${shownText} ${meta.juego ? comicText() : ''} ${body}`.toLowerCase();
  for (const word of BANNED_WORDS) {
    if (new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, 'u').test(text))
      errors.push(`${file}: usa la palabra "${word}" (tono del blog, spec 08)`);
  }
  return errors;
}

/** Spec 16: the optional fields of a post in open review, with their errors in Spanish. */
function validateReview(meta, file) {
  const errors = [];
  if (meta.version !== undefined && !/^\d+\.\d+$/.test(String(meta.version))) errors.push(`${file}: "version" debe tener la forma N.N`);
  if (meta.updated !== undefined && (!DATE.test(meta.updated) || Number.isNaN(Date.parse(meta.updated)) || meta.updated < meta.date))
    errors.push(`${file}: "updated" debe ser AAAA-MM-DD y no anterior a "date"`);
  if (meta.review !== undefined && !REVIEW_STATES.includes(meta.review))
    errors.push(`${file}: "review" debe ser ${REVIEW_STATES.join(' o ')}`);
  if (meta.faq !== undefined && !(Array.isArray(meta.faq) && meta.faq.length > 0 && meta.faq.every((f) => isText(f?.q) && isText(f?.a))))
    errors.push(`${file}: "faq" debe ser una lista de preguntas con q y a`);
  if (meta.legislation !== undefined && !(Array.isArray(meta.legislation) && meta.legislation.every((id) => BLOG_LEGISLATION[id])))
    errors.push(`${file}: "legislation" solo admite ${Object.keys(BLOG_LEGISLATION).join(', ')}`);
  if (
    meta.mentions !== undefined &&
    !(Array.isArray(meta.mentions) && meta.mentions.every((m) => isText(m?.name) && /^https:\/\//.test(m?.url ?? '')))
  )
    errors.push(`${file}: "mentions" debe ser una lista con name y url https`);
  if (meta.image !== undefined && !/^[a-z0-9-]+\.png$/.test(meta.image))
    errors.push(`${file}: "image" debe ser un .png de la carpeta del artículo`);
  const change = (c) => /^\d+\.\d+$/.test(String(c?.version)) && DATE.test(c?.date ?? '') && c.date >= meta.date && isText(c?.note);
  if (
    meta.changes !== undefined &&
    !(
      Array.isArray(meta.changes) &&
      meta.changes.length > 0 &&
      meta.changes.every(change) &&
      String(meta.changes[0].version) === String(meta.version)
    )
  )
    errors.push(`${file}: "changes" debe ser una lista con version, date y note, y empezar por la versión actual`);
  return errors;
}

/** Validates all posts (also against repeated slugs) and returns them newest first. Throws on any error. */
export function loadPosts(files) {
  const posts = Object.entries(files).map(([file, raw]) => parsePost(raw, file.split('/').pop()));
  const errors = posts.flatMap(validatePost);
  const seen = new Set();
  for (const { meta, file } of posts) {
    if (seen.has(meta.slug)) errors.push(`${file}: el slug "${meta.slug}" está repetido`);
    seen.add(meta.slug);
  }
  if (errors.length) throw new Error(`Blog inválido:\n${errors.join('\n')}`);
  return posts
    .map(({ meta, body }) => ({ ...meta, body }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'es'));
}

/** The visible text of inline Markdown tokens (bold, links, code…), without any markup. */
// (join() turns a token without text, like a line break, into an empty string.)
const plainText = (tokens) => tokens.map((t) => (t.tokens ? plainText(t.tokens) : t.text)).join('');

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Spec 13: links and images only with https:, http:, mailto: or a relative address. A browser drops tabs and
// newlines anywhere in a URL and spaces or control characters at its start, so the check does the same first.
const ALLOWED_SCHEME = /^(https?|mailto):/i;
const ANY_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
export function isSafeHref(href) {
  let url = String(href).replace(/[\t\n\r]/g, '');
  while (url.length && url.charCodeAt(0) <= 0x20) url = url.slice(1);
  return ALLOWED_SCHEME.test(url) || !ANY_SCHEME.test(url);
}

/**
 * Markdown → HTML. Raw HTML inside the Markdown is escaped (no XSS, no outside resources), headings
 * get an id for anchors, and outside links open in a new tab with rel="noopener noreferrer".
 */
export function renderMarkdown(markdown, { figure, afterH2, tables = false } = {}) {
  const marked = new Marked({
    gfm: true,
    renderer: {
      html({ text }) {
        return escapeHtml(text);
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        // The anchor and the section name come from the tokens' text, never from HTML with its tags stripped.
        const text = plainText(tokens);
        const id = slugify(text);
        const after = depth === 2 && afterH2 ? afterH2(id, text) : '';
        return `<h${depth} id="${id}">${inner}</h${depth}>\n${after}`;
      },
      // Spec 16: Mermaid blocks become figures; anything else keeps marked's own rendering.
      code({ text, lang }) {
        return figure?.(lang, text) ?? false;
      },
      // Spec 16: wide tables scroll inside their own box on phones instead of widening the page.
      table(token) {
        if (!tables) return false;
        const cells = (row, tag) => row.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('');
        const rows = token.rows.map((r) => `<tr>${cells(r, 'td')}</tr>`).join('\n');
        return `<div class="tabla" tabindex="0"><table>\n<thead><tr>${cells(token.header, 'th')}</tr></thead>\n<tbody>${rows}</tbody>\n</table></div>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        // A blocked scheme stays visible as text, so the author sees it on the page and fixes it.
        if (!isSafeHref(href)) return `${text} (${escapeHtml(href)})`;
        const outside = /^https?:\/\//.test(href);
        const attrs = outside ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ''}${attrs}>${text}</a>`;
      },
      image({ href, title, text }) {
        if (!isSafeHref(href)) return `${escapeHtml(text)} (${escapeHtml(href)})`;
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ''}>`;
      },
    },
  });
  return marked.parse(markdown);
}

export const allTags = (posts) => [...new Set(posts.flatMap((p) => p.tags))].sort();

export const longDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

/** Tag links as seen from the page in folder `from`. */
const tagLinks = (tags, from) =>
  `<ul class="tags">${tags.map((t) => `<li><a href="${relative(from, tagDir(t))}">#${escapeHtml(t)}</a></li>`).join('')}</ul>`;

function postCard(post, from) {
  return `<article class="card post-card" data-testid="post-card">
<h2><a href="${relative(from, postDir(post.slug))}">${escapeHtml(post.title)}</a></h2>
<p class="muted"><time datetime="${post.date}">${longDate(post.date)}</time>${post.aiAssisted ? ' · <span class="ai-badge">Asistido con IA</span>' : ''}</p>
<p>${escapeHtml(post.description)}</p>
${tagLinks(post.tags, from)}
</article>`;
}

const jsonLdScript = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** Head tags of a static page: canonical, description, robots, Open Graph and its JSON-LD. */
export function headTags({
  url,
  title,
  description,
  type,
  jsonLd,
  robots = 'index, follow, max-image-preview:large',
  image = `${SITE_URL}og.png`,
}) {
  const meta = [
    ['name', 'description', description],
    ['name', 'robots', robots],
    ['property', 'og:type', type],
    ['property', 'og:url', url],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', image],
    ['property', 'og:locale', 'es_CL'],
    ['name', 'twitter:card', 'summary_large_image'],
  ];
  return [
    `<link rel="canonical" href="${url}" />`,
    ...meta.map(([key, name, content]) => `<meta ${key}="${name}" content="${escapeHtml(content)}" />`),
    jsonLdScript(jsonLd),
  ].join('\n    ');
}

export const author = (profile) => ({
  '@type': 'Person',
  '@id': `${SITE_URL}#manuel`,
  name: profile.name,
  url: SITE_URL,
  jobTitle: profile.title,
  sameAs: [profile.contact?.linkedin, profile.contact?.github].filter(Boolean),
});

export const breadcrumb = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

/** blog/index.html: every post, newest first, with the purpose line. */
export function buildBlogIndex(profile, posts) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': BLOG_URL,
        url: BLOG_URL,
        name: BLOG_TITLE,
        description: BLOG_PURPOSE,
        inLanguage: 'es-CL',
        author: author(profile),
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          url: absolute(postDir(p.slug)),
          datePublished: p.date,
        })),
      },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Blog', BLOG_URL],
      ]),
    ],
  };
  const html = `<main class="content legal blog" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(BLOG_DIR, '')}">← Volver al portafolio</a></nav>
<header>
<h1>Blog de investigación QA</h1>
<p class="lead">${escapeHtml(BLOG_PURPOSE)}</p>
<p class="muted">Por ${escapeHtml(profile.name)} · ${posts.length} artículos</p>
<nav aria-label="Etiquetas">${tagLinks(allTags(posts), BLOG_DIR)}</nav>
<p><a href="${relative(BLOG_DIR, TIMELINE_DIR)}" data-testid="timeline-link">Línea de tiempo de la protección de datos en Chile →</a></p>
</header>
<section class="post-list" aria-label="Artículos">
${posts.map((p) => postCard(p, BLOG_DIR)).join('\n')}
</section>
<footer class="muted"><a href="${relative(BLOG_DIR, '')}">Volver al portafolio</a> · <a href="${relative(BLOG_DIR, PRIVACY_DIR)}">Privacidad y términos</a> · ${versionFooter(BLOG_DIR)}</footer>
</main>`;
  return {
    title: BLOG_TITLE,
    head: headTags({ url: BLOG_URL, title: BLOG_TITLE, description: BLOG_PURPOSE, type: 'website', jsonLd }),
    html,
  };
}

/** blog/etiqueta/<tag>/: the posts of one tag. Not indexed (short lists that repeat the summaries). */
export function buildTagPage(profile, posts, tag) {
  const tagged = posts.filter((p) => p.tags.includes(tag));
  const dir = tagDir(tag);
  const url = absolute(dir);
  const title = `#${tag} · Blog de investigación QA · ${profile.name}`;
  const description = `Artículos de ${profile.name} con la etiqueta ${tag}: ${tagged.map((p) => p.title).join('; ')}.`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url, url, name: title, isPartOf: { '@id': BLOG_URL }, inLanguage: 'es-CL' },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Blog', BLOG_URL],
        [`#${tag}`, url],
      ]),
    ],
  };
  const html = `<main class="content legal blog" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(dir, BLOG_DIR)}">← Volver al blog</a></nav>
<header><h1>Artículos con #${escapeHtml(tag)}</h1><p class="muted">${tagged.length} de ${posts.length} artículos</p></header>
<section class="post-list" aria-label="Artículos">
${tagged.map((p) => postCard(p, dir)).join('\n')}
</section>
<footer class="muted"><a href="${relative(dir, BLOG_DIR)}">Todos los artículos</a> · <a href="${relative(dir, '')}">Volver al portafolio</a> · ${versionFooter(dir)}</footer>
</main>`;
  return {
    title,
    head: headTags({ url, title, description: description.slice(0, 300), type: 'website', jsonLd, robots: 'noindex, follow' }),
    html,
  };
}

/** Spec 16: the validation badges of a post, as text with a shape (the CSS gives "Oficial" its green). */
export const BADGES = [
  ['✅', 'ok', 'Oficial'],
  ['🟡', 'sec', 'Secundaria'],
  ['⚪', 'nv', 'No verificado'],
  ['❌', 'fix', 'Corregido'],
  ['⚠️', 'warn', 'Parcial'],
];
export const badges = (html) =>
  BADGES.reduce(
    (out, [emoji, cls, label]) =>
      out.replaceAll(emoji, `<span class="insignia ${cls}"><span aria-hidden="true">${emoji}</span> ${label}</span>`),
    html,
  );

/** Spec 16: a GitHub issue form to report an error, with the post and the section already filled in. */
export function reportUrl(post, section = '') {
  const params = new URLSearchParams({
    template: 'correccion-blog.yml',
    title: `Corrección: ${post.title}`,
    articulo: absolute(postDir(post.slug)),
    seccion: section,
  });
  return `${REPO_URL}/issues/new?${params}`;
}
const reportLink = (post, section, text = 'Reportar un error en esta sección') =>
  `<p class="reportar"><a href="${escapeHtml(reportUrl(post, section))}" target="_blank" rel="noopener noreferrer" data-testid="reportar">${text}</a></p>\n`;

/** Spec 16: "Mendoza Tapia, M." from "Manuel Mendoza Tapia", for the APA reference. */
const apaAuthor = (name) => {
  const [first, ...rest] = name.split(' ');
  return `${rest.join(' ')}, ${first[0]}.`;
};

/** Spec 16: the sheet of a post in review: author, version, dates, state, how to cite it and its versions. */
export function documentSheet(profile, post) {
  const version = String(post.version ?? '1.0');
  const modified = post.updated ?? post.date;
  const year = post.date.slice(0, 4);
  const day = longDate(post.date).replace(` de ${year}`, '');
  const cite = `${apaAuthor(profile.name)} (${year}, ${day}). <em>${escapeHtml(post.title)}</em> (versión ${escapeHtml(version)}). Blog de investigación QA. ${absolute(postDir(post.slug))}`;
  const link = (href, text) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  const history = (post.changes ?? [])
    .map(
      (c) =>
        `<li><strong>v${escapeHtml(String(c.version))}</strong> · <time datetime="${c.date}">${longDate(c.date)}</time>: ${escapeHtml(c.note)}</li>`,
    )
    .join('');
  return `<section class="ficha" aria-labelledby="ficha-titulo" data-testid="ficha">
<h2 id="ficha-titulo">Ficha del documento</h2>
<dl>
<dt>Autor</dt><dd>${escapeHtml(profile.name)}, ${escapeHtml(profile.title)} · ${link(profile.contact.linkedin, 'LinkedIn')} · ${link(profile.contact.github, 'GitHub')}</dd>
<dt>Versión</dt><dd data-testid="ficha-version">${escapeHtml(version)}</dd>
<dt>Publicado</dt><dd><time datetime="${post.date}">${longDate(post.date)}</time></dd>
<dt>Actualizado</dt><dd><time datetime="${modified}">${longDate(modified)}</time></dd>
<dt>Estado</dt><dd>${post.review === 'abierta' ? 'Revisión abierta: puede contener errores' : 'Validado por especialistas'}</dd>
<dt>Cómo citar (APA)</dt><dd class="cita">${cite}</dd>
</dl>
${history ? `<details><summary>Historial de versiones</summary><ol class="versiones">${history}</ol></details>\n` : ''}</section>
`;
}

/** Spec 16: posts with this many sections or more get an index at the top. */
export const INDEX_MIN_SECTIONS = 8;

/** The diagrams and details of every post, from content/investigacion/<slug>/{diagramas/*.svg,detalles.json}. */
export function postAssets(diagramFiles = {}, detailFiles = {}) {
  const out = {};
  const slugOf = (path) => (path.split('/').at(-2) === 'diagramas' ? path.split('/').at(-3) : path.split('/').at(-2));
  for (const [path, details] of Object.entries(detailFiles)) out[slugOf(path)] = { diagrams: [], details };
  const number = (path) => Number(path.match(/flujo-(\d+)\.svg$/)[1]);
  for (const path of Object.keys(diagramFiles).sort((a, b) => number(a) - number(b))) {
    const slug = slugOf(path);
    if (!out[slug]) throw new Error(`${slug}: tiene diagramas pero no detalles.json`);
    out[slug].diagrams.push(diagramFiles[path]);
  }
  return out;
}

/** Spec 16: the browser script of the figures, as a classic script built from src/lib/blogInteractive.js. */
export const browserScript = (source, name = 'blogInteractive') =>
  `${source.replace(/^export function /m, 'function ')}\n${name}(document, window);\n`;

const words = (text) => text.split(/\s+/).filter(Boolean).length;

/**
 * Spec 17: the two views of a post with `visual`. Without JavaScript the switch stays hidden and both
 * views show; blog/vistas.js shows the switch and one view at a time. Spec 22: a post with `juego` has a
 * third view, the comic.
 */
function views(post, indexHtml, content) {
  const visualMinutes = readingMinutes(visualText(post.visual));
  const analyticMinutes = readingMinutes(post.body);
  // Three buttons need the detail on its own line to fit on a phone.
  const label = (name, detail) => (post.juego ? `${name} <small>${detail}</small>` : `${name} · ${detail}`);
  return `<div class="vistas" data-vistas data-testid="vistas">
<div class="selector-vistas${post.juego ? ' tres' : ''}" role="group" aria-label="Elige cómo leer: visual${post.juego ? ', analítica o juego' : ' o analítica'}" hidden>
<button type="button" data-vista-boton="visual" aria-pressed="true">${label('Visual', `${visualMinutes} min`)}</button>
<button type="button" data-vista-boton="analitica" aria-pressed="false">${label('Analítica', `${analyticMinutes} min`)}</button>${post.juego ? `\n<button type="button" data-vista-boton="juego" aria-pressed="false">${label('Juego', '17 finales')}</button>` : ''}
</div>
<section class="vista vista-visual" aria-label="Vista visual, ${visualMinutes} min" data-testid="vista-visual">
${renderVisual(post.visual)}
</section>
<section class="vista vista-analitica" aria-label="Vista analítica, ${analyticMinutes} min" data-testid="vista-analitica">
${indexHtml}${content}
</section>${post.juego ? `\n${comicView()}` : ''}
</div>`;
}

/** blog/<slug>/: one post, with its sources, the AI note and previous/next links. */
export function buildPostPage(profile, posts, post, assets) {
  const dir = postDir(post.slug);
  const url = absolute(dir);
  const index = posts.indexOf(post);
  const newer = posts[index - 1];
  const older = posts[index + 1];
  const open = post.review === 'abierta';
  const modified = post.updated ?? post.date;
  const image = post.image ? absolute(`${dir}${post.image}`) : `${SITE_URL}og.png`;
  const figures = assets ? makeFigureRenderer(post, assets) : null;
  const sections = [];
  const body = renderMarkdown(post.body, {
    figure: figures?.render,
    tables: Boolean(post.review || post.juego),
    afterH2: (id, text) => {
      sections.push([id, text]);
      return post.review ? reportLink(post, text) : '';
    },
  });
  const faq = post.faq ?? [];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': url,
        url,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: modified,
        inLanguage: 'es-CL',
        keywords: post.tags.join(', '),
        author: author(profile),
        isPartOf: { '@id': BLOG_URL },
        image,
        citation: post.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })),
        ...(post.version ? { version: String(post.version), wordCount: words(post.body), isAccessibleForFree: true } : {}),
        ...(post.legislation
          ? {
              about: post.legislation.map((id) => {
                const law = BLOG_LEGISLATION[id];
                return {
                  '@type': 'Legislation',
                  name: law.name,
                  legislationIdentifier: law.identifier,
                  legislationDate: law.date,
                  legislationJurisdiction: 'CL',
                  url: law.url,
                };
              }),
            }
          : {}),
        ...(post.mentions ? { mentions: post.mentions.map((m) => ({ '@type': 'SoftwareApplication', name: m.name, url: m.url })) } : {}),
      },
      ...(faq.length
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${url}#preguntas-frecuentes`,
              mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ]
        : []),
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Blog', BLOG_URL],
        [post.title, url],
      ]),
    ],
  };
  const sources = post.sources
    .map((s) => `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)}</a></li>`)
    .join('\n');
  const nav = [
    older ? `<a href="${relative(dir, postDir(older.slug))}" rel="prev">← ${escapeHtml(older.title)}</a>` : '',
    newer ? `<a href="${relative(dir, postDir(newer.slug))}" rel="next">${escapeHtml(newer.title)} →</a>` : '',
  ]
    .filter(Boolean)
    .join('');
  const notice = open
    ? `<aside class="aviso-revision" data-testid="aviso-revision">
<p><strong>Análisis en revisión abierta · v${escapeHtml(String(post.version ?? '1.0'))} · vigente al ${longDate(modified)}.</strong> Puede contener errores. Si encuentras uno, repórtalo con la fuente oficial: reviso cada reporte en un plazo de ${REVIEW_DAYS} días y cada corrección queda en el registro de cambios.</p>
<p><a href="${escapeHtml(reportUrl(post))}" target="_blank" rel="noopener noreferrer" data-testid="reportar">Reportar un error</a> (formulario público en GitHub) o escribe al <a href="${relative(dir, PRIVACY_DIR)}">contacto del sitio</a>. Las citas textuales en formato APA están en preparación.</p>
</aside>`
    : '';
  const toc = [...sections, ...(faq.length ? [['preguntas-frecuentes', 'Preguntas frecuentes']] : []), ['fuentes', 'Fuentes']];
  const indexHtml =
    sections.length >= INDEX_MIN_SECTIONS
      ? `<nav class="indice" aria-label="Índice" data-testid="indice"><strong>Índice</strong><ol>${toc.map(([id, text]) => `<li><a href="#${id}">${escapeHtml(text)}</a></li>`).join('')}</ol></nav>`
      : '';
  const faqHtml = faq.length
    ? `<section class="faq" id="preguntas-frecuentes"><h2>Preguntas frecuentes</h2>
${post.review ? reportLink(post, 'Preguntas frecuentes') : ''}<dl>${faq.map((f) => `<dt>${escapeHtml(f.q)}</dt><dd>${escapeHtml(f.a)}</dd>`).join('\n')}</dl></section>`
    : '';
  const content = post.review ? badges(body) : body;
  const blogFolder = relative(dir, BLOG_DIR);
  const interactive = figures
    ? `<div id="detalle" class="detalle" role="tooltip" hidden></div>
<script type="application/json" id="datos-detalles">${JSON.stringify(figures.details).replace(/</g, '\\u003c')}</script>
<script src="${blogFolder}interactivo.js" defer></script>`
    : '';
  const html = `<main class="content legal blog" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(dir, '')}">Portafolio</a> / <a href="${blogFolder}">Blog</a></nav>
<article class="post" data-testid="post">
<header>
<h1>${escapeHtml(post.title)}</h1>
<p class="muted">Por ${escapeHtml(profile.name)} · <time datetime="${post.date}">${longDate(post.date)}</time>${post.updated && post.updated !== post.date ? ` · actualizado el <time datetime="${post.updated}">${longDate(post.updated)}</time>` : ''}</p>
${tagLinks(post.tags, dir)}
</header>
${notice}${post.review ? documentSheet(profile, post) : ''}${post.visual ? views(post, indexHtml, content) : `${indexHtml}${content}`}
${faqHtml}<section class="sources" id="fuentes"><h2>Fuentes</h2><ul>
${sources}
</ul></section>
${post.aiAssisted ? `<p class="ai-note muted" data-testid="ai-note">${AI_NOTE}</p>` : ''}
${post.review ? reportLink(post, '', 'Reportar un error en este artículo') : ''}</article>
${nav ? `<nav class="post-nav" aria-label="Más artículos">${nav}</nav>` : ''}
<footer class="muted"><a href="${blogFolder}">Todos los artículos</a> · <a href="${relative(dir, '')}">Volver al portafolio</a> · ${versionFooter(dir)}</footer>
</main>${interactive}${post.visual ? `\n<script src="${blogFolder}vistas.js" defer></script>` : ''}${post.juego ? `\n<script type="module" src="${blogFolder}comic.js"></script>` : ''}`;
  const articleMeta = post.review
    ? [
        `<meta property="article:published_time" content="${post.date}" />`,
        `<meta property="article:modified_time" content="${modified}" />`,
        ...post.tags.map((t) => `<meta property="article:tag" content="${escapeHtml(t)}" />`),
      ]
    : [];
  // The blog stylesheet: figures (spec 16), the review notice and sheet, and the two views (spec 17).
  const styles = figures || post.review || post.visual ? [`<link rel="stylesheet" href="${blogFolder}diagramas.css" />`] : [];
  if (post.juego) styles.push(`<link rel="stylesheet" href="${blogFolder}comic.css" />`);
  return {
    title: `${post.title} · ${profile.name}`,
    head: [
      headTags({ url, title: post.title, description: post.description, type: 'article', jsonLd, image }),
      ...articleMeta,
      ...styles,
    ].join('\n    '),
    html,
  };
}

/** Every blog page, keyed by its file inside dist/. `assets` = postAssets(): diagrams and details by slug. */
export function buildBlogPages(profile, posts, assets = {}) {
  const pages = { [fileOf(BLOG_DIR)]: buildBlogIndex(profile, posts) };
  for (const post of posts) pages[fileOf(postDir(post.slug))] = buildPostPage(profile, posts, post, assets[post.slug]);
  for (const tag of allTags(posts)) pages[fileOf(tagDir(tag))] = buildTagPage(profile, posts, tag);
  return pages;
}

/** Old addresses of spec 08 (blog/<slug>.html, blog/etiqueta-<tag>.html) and the folder each moved to. */
export function blogRedirects(posts) {
  return [
    ...posts.map((p) => [`${BLOG_DIR}${p.slug}.html`, postDir(p.slug)]),
    ...allTags(posts).map((t) => [`${BLOG_DIR}etiqueta-${t}.html`, tagDir(t)]),
  ];
}
