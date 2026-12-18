// One page per project (spec 12): content/proyectos/<slug>.md tells how the project was done —
// problem, role, the agentic method and its decisions, architecture, testing, evidence, measured
// results, known limits and what would be done differently. profile.json stays the source of the
// card (name, period, description, tech); the Markdown only adds the detail. Build-time only.
import { author, breadcrumb, headTags, longDate, parsePost, renderMarkdown } from './blog.js';
import { escapeHtml } from './privacy.js';
import { BLOG_DIR, PROJECTS_DIR, absolute, fileOf, postDir, projectDir, relative } from './routes.js';
import { SITE_URL } from './site.js';
import { versionFooter } from './version.js';

export const PROJECTS_URL = absolute(PROJECTS_DIR);
export const PROJECTS_TITLE = 'Proyectos de Manuel Mendoza Tapia: cómo se hicieron, con evidencia';
export const PROJECTS_DESCRIPTION =
  'Cada proyecto del portafolio con su problema, su metodología agéntica, las decisiones tomadas, las pruebas, la evidencia, los resultados medidos y sus limitaciones conocidas.';
export const PENDING = 'Pendiente de evidencia.';

/** The sections every project page has, in this order (## headings of the Markdown). */
export const SECTIONS = [
  'El problema',
  'Mi rol',
  'Cómo trabajé: metodología agéntica y decisiones',
  'Cómo funciona',
  'Cómo lo probé',
  'Evidencia',
  'Resultados medidos',
  'Limitaciones conocidas',
  'Qué haría distinto',
];

export const ESTADOS = ['en producción', 'prototipo', 'en desarrollo'];
/** Evidence limits: what keeps the pages light (spec 12). */
export const MAX_IMAGE_BYTES = 400_000;
export const MAX_VIDEO_BYTES = 5_000_000;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|mp4|vtt)$/;
const DURATION = /^PT(\d+M)?\d+S$/;

/** Splits the body into its ## sections: [{ title, markdown }]. */
export function splitSections(body) {
  const parts = body.split(/^## (.+)$/m);
  const sections = [];
  for (let i = 1; i < parts.length; i += 2) sections.push({ title: parts[i].trim(), markdown: parts[i + 1].trim() });
  return sections;
}

/**
 * Every problem of a project page, in Spanish; empty when it is valid. `profile` gives the project the
 * page belongs to, `posts` the blog slugs it may cite, and `files` the evidence that exists, as
 * { 'proyectos/<slug>/<file>': size in bytes } (public/proyectos/ at build time).
 */
export function validateProject({ meta, body, file }, { profile, postSlugs, files }) {
  const errors = [];
  const slug = file.replace(/\.md$/, '');
  if (!SLUG.test(slug)) errors.push(`${file}: el nombre del archivo debe ser minúsculas-con-guiones`);
  const project = profile.projects.find((p) => p.name === meta.proyecto);
  if (!project) errors.push(`${file}: "proyecto" debe ser el nombre exacto de un proyecto de profile.json`);
  else if (project.page !== slug) errors.push(`${file}: en profile.json, "${meta.proyecto}" debe tener "page": "${slug}"`);
  if (typeof meta.descripcion !== 'string' || meta.descripcion.length < 50 || meta.descripcion.length > 160)
    errors.push(`${file}: "descripcion" debe tener entre 50 y 160 caracteres (meta description)`);
  if (typeof meta.rol !== 'string' || !meta.rol.trim()) errors.push(`${file}: falta "rol"`);
  if (!ESTADOS.includes(meta.estado)) errors.push(`${file}: "estado" debe ser uno de: ${ESTADOS.join(', ')}`);
  if (!DATE.test(meta.fecha ?? '')) errors.push(`${file}: "fecha" (última revisión) debe ser AAAA-MM-DD`);
  for (const [i, m] of (meta.metricas ?? []).entries()) {
    if (![m?.nombre, m?.valor, m?.como].every((v) => typeof v === 'string' && v.trim()))
      errors.push(`${file}: metricas[${i}] necesita nombre, valor y como (cómo se midió)`);
  }
  for (const s of meta.blog ?? []) if (!postSlugs.includes(s)) errors.push(`${file}: el artículo "${s}" no existe en el blog`);

  const titles = splitSections(body).map((s) => s.title);
  if (titles.join('|') !== SECTIONS.join('|')) errors.push(`${file}: las secciones deben ser, en orden: ${SECTIONS.join(' · ')}`);

  const have = (name) => files[`proyectos/${slug}/${name}`];
  for (const [i, e] of (meta.evidencia ?? []).entries()) {
    const where = `${file}: evidencia[${i}]`;
    if (!['imagen', 'video'].includes(e?.tipo)) errors.push(`${where}: "tipo" debe ser imagen o video`);
    if (!e?.titulo?.trim() || !e?.descripcion?.trim()) errors.push(`${where}: falta "titulo" o "descripcion" (texto alternativo)`);
    const needed = e?.tipo === 'video' ? [e.archivo, e.portada, e.subtitulos] : [e?.archivo];
    for (const name of needed) {
      if (!FILE.test(name ?? '')) errors.push(`${where}: "${name}" debe ser un .png, .mp4 o .vtt en minúsculas-con-guiones`);
      else if (have(name) === undefined) errors.push(`${where}: falta public/proyectos/${slug}/${name}`);
    }
    if (e?.tipo === 'imagen' && !/\.png$/.test(e.archivo ?? '')) errors.push(`${where}: una imagen es .png en escala de grises`);
    if (e?.tipo === 'video') {
      if (!/\.mp4$/.test(e.archivo ?? '')) errors.push(`${where}: un video es .mp4`);
      if (!/\.png$/.test(e.portada ?? '')) errors.push(`${where}: "portada" es un .png`);
      if (!/\.vtt$/.test(e.subtitulos ?? '')) errors.push(`${where}: "subtitulos" es un .vtt`);
      if (!DURATION.test(e.duracion ?? '')) errors.push(`${where}: "duracion" en formato ISO 8601, por ejemplo PT12S`);
      if (have(e.archivo) > MAX_VIDEO_BYTES) errors.push(`${where}: ${e.archivo} pesa más de 5 MB`);
    }
    if (e?.tipo === 'imagen' && have(e.archivo) > MAX_IMAGE_BYTES) errors.push(`${where}: ${e.archivo} pesa más de 400 kB`);
    if (![e?.ancho, e?.alto].every((n) => Number.isInteger(n) && n > 0)) errors.push(`${where}: "ancho" y "alto" en píxeles`);
  }
  return errors;
}

/** Validates every project page and returns them with their slug, in profile.json order. Throws on any error. */
export function loadProjects(markdownFiles, context) {
  const pages = Object.entries(markdownFiles).map(([path, raw]) => parsePost(raw, path.split('/').pop()));
  const errors = pages.flatMap((page) => validateProject(page, context));
  for (const project of context.profile.projects) {
    if (project.page && !pages.some((p) => p.file === `${project.page}.md`))
      errors.push(`profile.json: "${project.name}" apunta a la página "${project.page}", pero falta content/proyectos/${project.page}.md`);
  }
  if (errors.length) throw new Error(`Proyectos inválidos:\n${errors.join('\n')}`);
  const order = (page) => context.profile.projects.findIndex((p) => p.name === page.meta.proyecto);
  return pages
    .sort((a, b) => order(a) - order(b))
    .map(({ meta, body, file }) => ({
      ...meta,
      slug: file.replace(/\.md$/, ''),
      body,
      project: context.profile.projects[order({ meta })],
    }));
}

const mediaUrl = (page, name) => `${absolute(projectDir(page.slug))}${name}`;

function evidenceHtml(page) {
  if (!page.evidencia?.length) return '';
  const items = page.evidencia.map((e) => {
    const media =
      e.tipo === 'video'
        ? `<video controls preload="none" playsinline width="${e.ancho}" height="${e.alto}" poster="./${e.portada}" aria-describedby="${page.slug}-${e.archivo}-desc"><source src="./${e.archivo}" type="video/mp4" /><track kind="captions" srclang="es" label="Español" src="./${e.subtitulos}" default /></video>`
        : `<img src="./${e.archivo}" alt="${escapeHtml(e.descripcion)}" width="${e.ancho}" height="${e.alto}" loading="lazy" decoding="async" />`;
    return `<figure class="evidencia" data-testid="evidencia" data-tipo="${e.tipo}">${media}<figcaption id="${page.slug}-${e.archivo}-desc"><strong>${escapeHtml(e.titulo)}.</strong> ${escapeHtml(e.descripcion)}</figcaption></figure>`;
  });
  return `<div class="galeria">${items.join('\n')}</div>`;
}

function metricsHtml(page) {
  if (!page.metricas?.length) return '';
  return `<dl class="metricas" data-testid="metricas">${page.metricas
    .map((m) => `<div><dt>${escapeHtml(m.nombre)}</dt><dd>${escapeHtml(m.valor)}</dd><dd class="muted">${escapeHtml(m.como)}</dd></div>`)
    .join('')}</dl>`;
}

const sectionId = (title) =>
  title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function buildProjectJsonLd(profile, page) {
  const url = absolute(projectDir(page.slug));
  const work = {
    '@type': page.repositorio ? ['CreativeWork', 'SoftwareSourceCode'] : 'CreativeWork',
    '@id': `${url}#proyecto`,
    url,
    name: page.project.name,
    headline: page.titulo,
    description: page.descripcion,
    inLanguage: 'es-CL',
    author: author(profile),
    dateModified: page.fecha,
    keywords: page.project.tech.join(', '),
    creativeWorkStatus: page.estado,
    isPartOf: { '@id': `${SITE_URL}#sitio` },
    ...(page.repositorio ? { codeRepository: page.repositorio, programmingLanguage: page.project.tech } : {}),
  };
  const videos = (page.evidencia ?? [])
    .filter((e) => e.tipo === 'video')
    .map((e) => ({
      '@type': 'VideoObject',
      name: e.titulo,
      description: e.descripcion,
      thumbnailUrl: mediaUrl(page, e.portada),
      contentUrl: mediaUrl(page, e.archivo),
      uploadDate: page.fecha,
      duration: e.duracion,
      inLanguage: 'es-CL',
    }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { ...work, ...(videos.length ? { video: videos } : {}) },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Proyectos', PROJECTS_URL],
        [page.project.name, url],
      ]),
    ],
  };
}

export function buildProjectHtml(profile, page, posts = []) {
  const dir = projectDir(page.slug);
  const related = (page.blog ?? []).map((slug) => posts.find((p) => p.slug === slug)).filter(Boolean);
  const sections = splitSections(page.body).map(({ title, markdown }) => {
    const id = sectionId(title);
    const text = markdown ? renderMarkdown(markdown).replaceAll(' id="', ` id="${id}-`) : `<p class="muted">${PENDING}</p>`;
    const extra = title === 'Evidencia' ? evidenceHtml(page) : title === 'Resultados medidos' ? metricsHtml(page) : '';
    return `<section id="${id}"><h2>${escapeHtml(title)}</h2>\n${text}\n${extra}</section>`;
  });
  const repo = page.repositorio
    ? ` · <a href="${escapeHtml(page.repositorio)}" target="_blank" rel="noopener noreferrer">Repositorio ↗</a>`
    : '';
  return `<main class="content legal project-page" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(dir, '')}">Portafolio</a> / <a href="${relative(dir, PROJECTS_DIR)}">Proyectos</a> / <span aria-current="page">${escapeHtml(page.project.name)}</span></nav>
<header>
<h1>${escapeHtml(page.project.name)}</h1>
<p class="lead">${escapeHtml(page.project.description)}</p>
<p class="muted">${escapeHtml(page.project.period)} · <span class="tag">${escapeHtml(page.estado)}</span> · Revisado el <time datetime="${page.fecha}">${longDate(page.fecha)}</time>${repo}</p>
<p><strong>Rol:</strong> ${escapeHtml(page.rol)}</p>
<ul class="tags">${page.project.tech.map((t) => `<li><span>${escapeHtml(t)}</span></li>`).join('')}</ul>
<nav aria-label="Secciones" class="indice"><ol>${SECTIONS.map((t) => `<li><a href="#${sectionId(t)}">${escapeHtml(t)}</a></li>`).join('')}</ol></nav>
</header>
${sections.join('\n')}
${
  related.length
    ? `<section id="relacionados"><h2>Artículos relacionados</h2><ul>${related.map((p) => `<li><a href="${relative(dir, postDir(p.slug))}">${escapeHtml(p.title)}</a></li>`).join('')}</ul></section>`
    : ''
}
<footer class="muted"><a href="${relative(dir, PROJECTS_DIR)}">Todos los proyectos</a> · <a href="${relative(dir, '')}">Volver al portafolio</a> · ${versionFooter(dir)}</footer>
</main>`;
}

/** proyectos/<slug>/: one project, with its own SEO (title, description, image, JSON-LD with its videos). */
export function buildProjectPage(profile, page, posts = []) {
  const firstImage = (page.evidencia ?? []).find((e) => e.tipo === 'imagen');
  return {
    title: `${page.titulo} · ${profile.name}`,
    head: headTags({
      url: absolute(projectDir(page.slug)),
      title: page.titulo,
      description: page.descripcion,
      type: 'article',
      jsonLd: buildProjectJsonLd(profile, page),
      ...(firstImage ? { image: mediaUrl(page, firstImage.archivo) } : {}),
    }),
    html: buildProjectHtml(profile, page, posts),
  };
}

/** proyectos/: every project of profile.json; those without a page yet say so. */
export function buildProjectsIndex(profile, pages) {
  const cards = profile.projects.map((project) => {
    const page = pages.find((p) => p.project.name === project.name);
    const title = page
      ? `<a href="${relative(PROJECTS_DIR, projectDir(page.slug))}">${escapeHtml(project.name)}</a>`
      : escapeHtml(project.name);
    return `<article class="card" data-testid="project-card" data-page="${page ? page.slug : ''}">
<h2>${title}</h2>
<p class="muted">${escapeHtml(project.period)}${page ? ` · <span class="tag">${escapeHtml(page.estado)}</span>` : ''}</p>
<p>${escapeHtml(project.description)}</p>
${page ? '' : `<p class="muted">Página de detalle en preparación: ${PENDING.toLowerCase()}</p>`}
</article>`;
  });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': PROJECTS_URL,
        url: PROJECTS_URL,
        name: PROJECTS_TITLE,
        description: PROJECTS_DESCRIPTION,
        inLanguage: 'es-CL',
        isPartOf: { '@id': `${SITE_URL}#sitio` },
        author: author(profile),
        hasPart: pages.map((p) => ({ '@id': `${absolute(projectDir(p.slug))}#proyecto` })),
      },
      breadcrumb([
        ['Portafolio', SITE_URL],
        ['Proyectos', PROJECTS_URL],
      ]),
    ],
  };
  const html = `<main class="content legal projects-page" id="contenido">
<nav class="breadcrumb" aria-label="Ruta"><a href="${relative(PROJECTS_DIR, '')}">← Volver al portafolio</a></nav>
<header>
<h1>Proyectos</h1>
<p class="lead">Cómo se hizo cada proyecto: el problema, la metodología agéntica, las decisiones, las pruebas, la evidencia, los resultados medidos y lo que todavía falta.</p>
<p class="muted">Por ${escapeHtml(profile.name)} · ${pages.length} de ${profile.projects.length} con página de detalle</p>
</header>
<section class="post-list" aria-label="Proyectos">
${cards.join('\n')}
</section>
<footer class="muted"><a href="${relative(PROJECTS_DIR, BLOG_DIR)}">Blog</a> · <a href="${relative(PROJECTS_DIR, '')}">Volver al portafolio</a> · ${versionFooter(PROJECTS_DIR)}</footer>
</main>`;
  return {
    title: `Proyectos · ${profile.name}`,
    head: headTags({ url: PROJECTS_URL, title: PROJECTS_TITLE, description: PROJECTS_DESCRIPTION, type: 'website', jsonLd }),
    html,
  };
}

/** Every project page, keyed by its file inside dist/. */
export function buildProjectPages(profile, pages, posts = []) {
  const out = { [fileOf(PROJECTS_DIR)]: buildProjectsIndex(profile, pages) };
  for (const page of pages) out[fileOf(projectDir(page.slug))] = buildProjectPage(profile, page, posts);
  return out;
}
