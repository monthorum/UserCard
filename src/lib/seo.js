import { NOTICE_DATE, TIMELINE_VERIFIED_AT } from './legal.js';
import { BLOG_DIR, CV_FILE, PRIVACY_DIR, PROJECTS_DIR, TIMELINE_DIR, VERSIONS_DIR, absolute, postDir, projectDir } from './routes.js';
import { byCertType } from './formation.js';
import { SITE_URL } from './site.js';

// Everything here is generated from profile.json (spec 02): never write SEO data by hand.
export const OG_IMAGE = `${SITE_URL}og.png`;
export const DESCRIPTION_MAX = 155;

/** "Santiago, Chile · Remoto o híbrido" → { place: "Santiago, Chile", city: "Santiago", country: "Chile", modality }. */
export function parseLocation(location) {
  const [place, modality = ''] = location.split('·').map((part) => part.trim());
  const [city, country = ''] = place.split(',').map((part) => part.trim());
  return { place, city, country, modality };
}

/** Meta description: name, title and the first sentence of the summary, cut at a word under 155 characters. */
export function buildDescription(profile) {
  const firstSentence = profile.summary.split(/(?<=\.)\s/)[0];
  const full = `${profile.name}, ${profile.title}. ${firstSentence}`;
  if (full.length <= DESCRIPTION_MAX) return full;
  return `${full.slice(0, DESCRIPTION_MAX - 1).replace(/\s+\S*$/, '')}…`;
}

/**
 * Frequently asked questions for answer engines (AEO). Each answer opens with the direct answer in
 * one sentence, and only says what profile.json says. A question without data is left out.
 * The answers do not repeat the summary or the skills, which are already on the page: each one
 * adds something the page does not say in one line (where, how to see the work, how to reach him).
 */
export function buildFaq(profile) {
  const { name, title, contact } = profile;
  const { place, modality } = parseLocation(profile.location);
  const faq = [{ question: `¿Qué hace ${name}?`, answer: `${name} es ${title} en ${place}.` }];
  const withPage = profile.projects.filter((project) => project.page).map((project) => project.name);
  if (withPage.length) {
    faq.push({
      question: '¿Dónde se ve cómo trabaja?',
      answer: `En las páginas de proyecto (${absolute(PROJECTS_DIR)}): cómo se hizo ${withPage.join(' y ')}, con sus decisiones, evidencia en video e imagen y limitaciones conocidas.`,
    });
  }
  if (modality) {
    faq.push({
      question: '¿Está disponible para trabajo remoto o híbrido?',
      answer: `Sí. Está en ${place} y acepta trabajo ${modality.toLowerCase()}.`,
    });
  }
  faq.push({
    question: `¿Dónde puedo leer los artículos de ${name}?`,
    answer: `En su blog de investigación QA (${SITE_URL}blog/), con técnicas ISTQB, casos reales y cómo aplicarlas con IA.`,
  });
  faq.push({
    question: `¿Cómo contactar a ${name}?`,
    answer: `Por correo a ${contact.email}, por LinkedIn (${contact.linkedin}) o en GitHub (${contact.github}).`,
  });
  return faq;
}

/** JSON-LD graph: ProfilePage → Person, WebSite and FAQPage. */
export function buildJsonLd(profile) {
  const { city, country } = parseLocation(profile.location);
  const person = {
    '@type': 'Person',
    '@id': `${SITE_URL}#manuel`,
    name: profile.name,
    jobTitle: profile.title,
    description: profile.summary,
    url: SITE_URL,
    image: OG_IMAGE,
    address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: country },
    sameAs: [profile.contact.linkedin, profile.contact.github],
    knowsAbout: profile.skills.flatMap((group) => group.items),
    hasCredential: profile.certifications.map((cert) => ({
      '@type': 'EducationalOccupationalCredential',
      name: cert.name,
      credentialCategory: 'certificate',
      recognizedBy: { '@type': 'Organization', name: cert.issuer },
      ...(cert.year ? { dateCreated: cert.year } : {}),
      ...(cert.url ? { url: cert.url } : {}),
    })),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': SITE_URL,
        url: SITE_URL,
        name: `${profile.name} · ${profile.title}`,
        inLanguage: 'es-CL',
        dateModified: profile.updatedAt,
        mainEntity: { '@id': person['@id'] },
      },
      person,
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}#sitio`,
        url: SITE_URL,
        name: `${profile.name} · Portafolio`,
        inLanguage: 'es-CL',
        hasPart: { '@type': 'Blog', '@id': `${SITE_URL}blog/`, url: `${SITE_URL}blog/` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}#preguntas`,
        mainEntity: buildFaq(profile).map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Tags for <head>: canonical, description, robots, Open Graph, Twitter Card and the JSON-LD. */
export function buildHeadTags(profile) {
  const title = `${profile.name} · ${profile.title}`;
  const description = buildDescription(profile);
  // "<" is escaped inside the JSON so no string in profile.json can close the script tag.
  const jsonLd = JSON.stringify(buildJsonLd(profile)).replace(/</g, '\\u003c');
  const meta = [
    ['name', 'description', description],
    ['name', 'robots', 'index, follow, max-image-preview:large'],
    ['property', 'og:type', 'profile'],
    ['property', 'og:url', SITE_URL],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', OG_IMAGE],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:locale', 'es_CL'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', OG_IMAGE],
  ];
  return [
    `<link rel="canonical" href="${SITE_URL}" />`,
    ...meta.map(([key, name, content]) => `<meta ${key}="${name}" content="${escapeAttr(content)}" />`),
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');
}

/**
 * sitemap.xml: the portfolio, the privacy page, the law timeline (spec 10) and, with posts, the blog
 * and each post (spec 08). Only the clean folder routes: tag pages are noindex and redirects are left out.
 */
export function buildSitemap(profile, posts = [], versionsDate = null, projects = []) {
  const newest = posts[0]?.date;
  const projectsDate = projects
    .map((p) => p.fecha)
    .sort()
    .at(-1);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>${SITE_URL}</loc><lastmod>${profile.updatedAt}</lastmod></url>`,
    `  <url><loc>${absolute(PRIVACY_DIR)}</loc><lastmod>${NOTICE_DATE}</lastmod></url>`,
    `  <url><loc>${absolute(TIMELINE_DIR)}</loc><lastmod>${TIMELINE_VERIFIED_AT}</lastmod></url>`,
    ...(versionsDate ? [`  <url><loc>${absolute(VERSIONS_DIR)}</loc><lastmod>${versionsDate}</lastmod></url>`] : []),
    ...(projectsDate ? [`  <url><loc>${absolute(PROJECTS_DIR)}</loc><lastmod>${projectsDate}</lastmod></url>`] : []),
    ...projects.map((p) => `  <url><loc>${absolute(projectDir(p.slug))}</loc><lastmod>${p.fecha}</lastmod></url>`),
    ...(newest ? [`  <url><loc>${absolute(BLOG_DIR)}</loc><lastmod>${newest}</lastmod></url>`] : []),
    // Spec 16: a corrected post tells search engines through its `updated` date.
    ...posts.map((p) => `  <url><loc>${absolute(postDir(p.slug))}</loc><lastmod>${p.updated ?? p.date}</lastmod></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

/** llms.txt (llmstxt.org): the profile as Markdown for language models. */
export function buildLlmsTxt(profile, posts = []) {
  const lines = [`# ${profile.name}`, '', `> ${profile.title} · ${profile.location}`, '', profile.summary, '', '## Skills', ''];
  for (const group of profile.skills) lines.push(`- **${group.category}:** ${group.items.join(', ')}`);
  lines.push('', '## Experiencia', '');
  for (const job of profile.experience) lines.push(`- **${job.company}** · ${job.role} (${job.period})`);
  lines.push('', '## Proyectos', '');
  for (const project of profile.projects)
    lines.push(
      `- ${project.url ? `[${project.name}](${project.url})` : project.name}: ${project.description}${project.page ? ` [Cómo se hizo](${absolute(projectDir(project.page))})` : ''}`,
    );
  lines.push('', '## Certificaciones y formación', '');
  for (const cert of byCertType(profile.certifications))
    lines.push(`- ${cert.name} · ${cert.issuer}${cert.year ? ` (${cert.year})` : ''}, ${cert.type}`);
  lines.push('', '## Idiomas', '');
  for (const language of profile.languages) lines.push(`- ${language.name}: ${language.level}${language.note ? `, ${language.note}` : ''}`);
  lines.push('', '## Contacto', '');
  lines.push(
    `- [Portafolio](${SITE_URL})`,
    `- [CV en PDF](${absolute(CV_FILE)})`,
    `- [LinkedIn](${profile.contact.linkedin})`,
    `- [GitHub](${profile.contact.github})`,
    `- Correo: ${profile.contact.email}`,
    '',
    ...(posts.length
      ? [
          '## Blog de investigación QA',
          '',
          `- [Blog](${absolute(BLOG_DIR)}): técnicas ISTQB, casos reales y cómo aplicarlas con IA.`,
          // Spec 16: a post in open review is not offered to language models until a specialist validates it.
          ...posts.filter((p) => p.review !== 'abierta').map((p) => `- [${p.title}](${absolute(postDir(p.slug))}): ${p.description}`),
          '',
        ]
      : []),
    '## Privacidad y derechos',
    '',
    `- [Privacidad y términos de uso](${absolute(PRIVACY_DIR)}): qué datos se tratan, cookies, normas aplicables y cómo ejercer tus derechos.`,
    `- [Línea de tiempo de la protección de datos personales en Chile](${absolute(TIMELINE_DIR)}): de la Ley 19.628 (1999) a la Ley 21.719, con cada fecha citada a la Biblioteca del Congreso Nacional.`,
    `- [Versiones](${absolute(VERSIONS_DIR)}): cada versión publicada, con su fecha, sus cambios y sus compromisos verificables (SHA-256, SBOM CycloneDX y atestación Sigstore).`,
    '',
  );
  return lines.join('\n');
}

/** robots.txt for /UserCard/ (informative: crawlers only read the domain root's, see docs/raiz-dominio/). */
export function buildRobots() {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${SITE_URL}sitemap.xml`, ''].join('\n');
}
