import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import {
  buildDescription,
  buildFaq,
  buildHeadTags,
  buildJsonLd,
  buildLlmsTxt,
  buildRobots,
  buildSitemap,
  DESCRIPTION_MAX,
  OG_IMAGE,
  parseLocation,
} from '../../src/lib/seo.js';
import { SITE_URL } from '../../src/lib/site.js';

const skillCount = profile.skills.reduce((n, group) => n + group.items.length, 0);
const byType = (graph, type) => graph['@graph'].find((node) => node['@type'] === type);

describe('parseLocation', () => {
  it('separa ciudad, país y modalidad', () => {
    expect(parseLocation('Santiago, Chile · Remoto o híbrido')).toEqual({
      place: 'Santiago, Chile',
      city: 'Santiago',
      country: 'Chile',
      modality: 'Remoto o híbrido',
    });
    expect(parseLocation('Lima')).toEqual({ place: 'Lima', city: 'Lima', country: '', modality: '' });
  });
});

describe('buildDescription', () => {
  it('usa nombre, cargo y la primera frase del resumen, en menos de 155 caracteres', () => {
    const text = buildDescription(profile);
    expect(text.startsWith(`${profile.name}, ${profile.title}.`)).toBe(true);
    expect(text.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });

  it('corta en una palabra completa y agrega "…" si es largo; si es corto lo deja entero', () => {
    const long = buildDescription({ ...profile, summary: `${'palabra '.repeat(40)}fin.` });
    expect(long.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(long.endsWith('…')).toBe(true);
    expect(long.slice(0, -1).endsWith('palabra')).toBe(true);
    expect(buildDescription({ ...profile, summary: 'Corto.' })).toBe(`${profile.name}, ${profile.title}. Corto.`);
  });
});

describe('buildFaq', () => {
  it('responde 5 preguntas solo con datos del perfil, y cada respuesta abre con la respuesta directa', () => {
    const faq = buildFaq(profile);
    expect(faq.map((item) => item.question)).toEqual([
      `¿Qué hace ${profile.name}?`,
      '¿Qué herramientas de automatización usa?',
      '¿Trabaja con IA aplicada a QA?',
      '¿Está disponible para trabajo remoto o híbrido?',
      `¿Cómo contactar a ${profile.name}?`,
    ]);
    expect(faq[0].answer).toContain(profile.summary);
    expect(faq[1].answer).toBe('Automatiza pruebas con Playwright, Cypress, Selenium WebDriver, Appium, WebdriverIO y Page Object Model.');
    expect(faq[2].answer.startsWith('Sí. Aplica Claude Code')).toBe(true);
    expect(faq[3].answer).toBe('Sí. Está en Santiago, Chile y acepta trabajo remoto o híbrido.');
    expect(faq[4].answer).toContain(profile.contact.email);
    expect(faq[4].answer).toContain(profile.contact.linkedin);
  });

  it('deja fuera las preguntas sin datos, y una sola herramienta no lleva "y"', () => {
    const small = { ...profile, location: 'Lima, Perú', skills: [{ category: 'Automatización de pruebas', items: ['Cypress'] }] };
    const faq = buildFaq(small);
    expect(faq).toHaveLength(3);
    expect(faq[1].answer).toBe('Automatiza pruebas con Cypress.');
    expect(buildFaq({ ...small, skills: [] })).toHaveLength(2);
  });
});

describe('buildJsonLd', () => {
  const graph = buildJsonLd(profile);

  it('describe ProfilePage → Person con los datos del perfil', () => {
    expect(graph['@context']).toBe('https://schema.org');
    const page = byType(graph, 'ProfilePage');
    const person = byType(graph, 'Person');
    expect(page.mainEntity['@id']).toBe(person['@id']);
    expect(page.dateModified).toBe(profile.updatedAt);
    expect(person).toEqual(
      expect.objectContaining({
        name: profile.name,
        jobTitle: profile.title,
        url: SITE_URL,
        image: OG_IMAGE,
        sameAs: [profile.contact.linkedin, profile.contact.github],
      }),
    );
    expect(person.address).toEqual({ '@type': 'PostalAddress', addressLocality: 'Santiago', addressCountry: 'Chile' });
    expect(person.knowsAbout).toHaveLength(skillCount);
    expect(person).not.toHaveProperty('email');
  });

  it('cada certificación es una credencial con su emisor, y año o enlace solo si existen', () => {
    const credentials = byType(graph, 'Person').hasCredential;
    expect(credentials).toHaveLength(profile.certifications.length);
    profile.certifications.forEach((cert, i) => {
      expect(credentials[i].name).toBe(cert.name);
      expect(credentials[i].recognizedBy.name).toBe(cert.issuer);
      expect(credentials[i].dateCreated).toBe(cert.year);
      expect(credentials[i].url).toBe(cert.url);
    });
    const bare = buildJsonLd({ ...profile, certifications: [{ name: 'X', issuer: 'Y' }] });
    expect(byType(bare, 'Person').hasCredential[0]).not.toHaveProperty('dateCreated');
    expect(byType(bare, 'Person').hasCredential[0]).not.toHaveProperty('url');
  });

  it('las preguntas de FAQPage son las mismas de la sección visible', () => {
    const faq = byType(graph, 'FAQPage').mainEntity;
    expect(faq.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(buildFaq(profile).map((q) => [q.question, q.answer]));
    expect(byType(graph, 'WebSite').url).toBe(SITE_URL);
  });
});

describe('buildHeadTags', () => {
  const head = buildHeadTags(profile);

  it('trae canonical, robots, Open Graph, Twitter y el JSON-LD parseable', () => {
    expect(head).toContain(`<link rel="canonical" href="${SITE_URL}" />`);
    expect(head).toContain('<meta name="robots" content="index, follow, max-image-preview:large" />');
    expect(head).toContain(`<meta property="og:image" content="${OG_IMAGE}" />`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
    const json = head.match(/<script type="application\/ld\+json">(.*)<\/script>/)[1];
    expect(JSON.parse(json)).toEqual(buildJsonLd(profile));
  });

  it('escapa comillas y "<" para que ningún texto del perfil rompa el HTML', () => {
    const tricky = buildHeadTags({ ...profile, title: 'A "B" & <C>', summary: 'x</script><b>.' });
    expect(tricky).toContain('content="Manuel Mendoza Tapia, A &quot;B&quot; &amp; &lt;C>. x&lt;/script>&lt;b>."');
    expect(tricky.match(/<\/script>/g)).toHaveLength(1);
  });
});

describe('archivos generados', () => {
  it('sitemap.xml con el portafolio (lastmod = updatedAt) y la página de privacidad (lastmod = fecha del aviso)', () => {
    const xml = buildSitemap(profile);
    expect(xml).toContain(`<loc>${SITE_URL}</loc><lastmod>${profile.updatedAt}</lastmod>`);
    expect(xml).toContain(`<loc>${SITE_URL}privacidad.html</loc><lastmod>2026-12-16</lastmod>`);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });

  it('llms.txt resume el perfil en Markdown con enlaces', () => {
    const md = buildLlmsTxt(profile);
    expect(md.startsWith(`# ${profile.name}\n`)).toBe(true);
    for (const group of profile.skills) expect(md).toContain(`- **${group.category}:** ${group.items.join(', ')}`);
    expect(md).toContain(`- [LinkedIn](${profile.contact.linkedin})`);
    expect(md).toContain(`- [Privacidad y términos de uso](${SITE_URL}privacidad.html)`);
    const linked = profile.projects.find((p) => p.url);
    expect(md).toContain(`[${linked.name}](${linked.url})`);
    const plain = buildLlmsTxt({ ...profile, projects: [{ name: 'P', description: 'd' }], certifications: [{ name: 'C', issuer: 'I' }] });
    expect(plain).toContain('- P: d');
    expect(plain).toContain('- C · I\n');
  });

  it('robots.txt permite todo y declara el sitemap', () => {
    expect(buildRobots()).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
  });
});
