// QA research blog (spec 08). Posts are Markdown files in content/investigacion/ with a YAML
// frontmatter; this module validates them, turns them into HTML and builds the static pages. It runs
// only at build time (prerender), so marked and yaml never reach the browser.
import { Marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import { escapeHtml } from './privacy.js';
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
  const text = `${meta.title ?? ''} ${meta.description ?? ''} ${body}`.toLowerCase();
  for (const word of BANNED_WORDS) {
    if (new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, 'u').test(text))
      errors.push(`${file}: usa la palabra "${word}" (tono del blog, spec 08)`);
  }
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
export function renderMarkdown(markdown) {
  const marked = new Marked({
    gfm: true,
    renderer: {
      html({ text }) {
        return escapeHtml(text);
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        return `<h${depth} id="${slugify(inner.replace(/<[^>]+>/g, ''))}">${inner}</h${depth}>\n`;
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

export const author = (profile) => ({ '@type': 'Person', '@id': `${SITE_URL}#manuel`, name: profile.name, url: SITE_URL });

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

/** blog/<slug>/: one post, with its sources, the AI note and previous/next links. */
export function buildPostPage(profile, posts, post) {
  const dir = postDir(post.slug);
  const url = absolute(dir);
  const index = posts.indexOf(post);
  const newer = posts[index - 1];
  const older = posts[index + 1];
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
        dateModified: post.date,
        inLanguage: 'es-CL',
        keywords: post.tags.join(', '),
        author: author(profile),
        isPartOf: { '@id': BLOG_URL },
        image: `${SITE_URL}og.png`,
        citation: post.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })),
      },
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
  const html = `<main class="content legal blog" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(dir, '')}">Portafolio</a> / <a href="${relative(dir, BLOG_DIR)}">Blog</a></nav>
<article class="post" data-testid="post">
<header>
<h1>${escapeHtml(post.title)}</h1>
<p class="muted">Por ${escapeHtml(profile.name)} · <time datetime="${post.date}">${longDate(post.date)}</time></p>
${tagLinks(post.tags, dir)}
</header>
${renderMarkdown(post.body)}
<section class="sources" id="fuentes"><h2>Fuentes</h2><ul>
${sources}
</ul></section>
${post.aiAssisted ? `<p class="ai-note muted" data-testid="ai-note">${AI_NOTE}</p>` : ''}
</article>
${nav ? `<nav class="post-nav" aria-label="Más artículos">${nav}</nav>` : ''}
<footer class="muted"><a href="${relative(dir, BLOG_DIR)}">Todos los artículos</a> · <a href="${relative(dir, '')}">Volver al portafolio</a> · ${versionFooter(dir)}</footer>
</main>`;
  return {
    title: `${post.title} · ${profile.name}`,
    head: headTags({ url, title: post.title, description: post.description, type: 'article', jsonLd }),
    html,
  };
}

/** Every blog page, keyed by its file inside dist/. */
export function buildBlogPages(profile, posts) {
  const pages = { [fileOf(BLOG_DIR)]: buildBlogIndex(profile, posts) };
  for (const post of posts) pages[fileOf(postDir(post.slug))] = buildPostPage(profile, posts, post);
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
