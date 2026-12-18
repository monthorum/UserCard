import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { CONTACT_EMAIL, LAWS, RIGHTS } from '../../src/lib/legal.js';
import {
  PRIVACY_PATH,
  PRIVACY_REDIRECT,
  PRIVACY_URL_ABS,
  buildPrivacyFaq,
  buildPrivacyHead,
  buildPrivacyHtml,
  buildPrivacyJsonLd,
  buildPrivacyPage,
  escapeHtml,
} from '../../src/lib/privacy.js';

const html = buildPrivacyHtml(profile);

describe('página de privacidad y términos (spec 07)', () => {
  it('tiene todas las secciones con anclas', () => {
    for (const id of [
      'responsable',
      'derechos',
      'ejercer',
      'datos',
      'cookies',
      'donde',
      'chile',
      'rgpd',
      'ee-uu',
      'normas',
      'gobernanza',
      'terminos',
      'english',
      'preguntas',
    ]) {
      expect(html).toContain(`id="${id}"`);
    }
  });

  it('lista cada derecho y explica cómo ejercerlo, gratis y en 2 días hábiles', () => {
    for (const right of RIGHTS) expect(html).toContain(`id="derecho-${right.id}"`);
    expect(html).toContain(`mailto:${CONTACT_EMAIL}?subject=Derechos%20de%20datos`);
    expect(html).toContain('máximo de 2 días hábiles');
    expect(html).toContain('<strong>gratis</strong>');
  });

  it('enlaza cada norma oficial en una pestaña nueva y segura', () => {
    for (const law of LAWS) {
      expect(html).toContain(`<a href="${escapeHtml(law.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(law.name)}</a>`);
    }
  });

  it('muestra la ley de hoy y la del 15-oct-2027, cada una con su fecha', () => {
    expect(html).toContain('data-desde="hoy"');
    expect(html).toContain('data-desde="2027-10-15"');
    expect(html).toContain('15 de octubre de 2027');
  });

  it('describe las cookies reales: sesión, Secure, SameSite=Strict, y la elección en localStorage', () => {
    expect(html).toContain('_ga_SRH9KVL93Y');
    expect(html).toContain('Hasta cerrar el navegador');
    expect(html).toContain('Almacenamiento local del navegador');
    expect(html).toContain('SameSite=Strict');
  });

  it('incluye términos de uso y un resumen en inglés', () => {
    expect(html).toContain('Términos de uso');
    expect(html).toContain('licencia MIT');
    expect(html).toContain('leyes de Chile');
    expect(html).toContain('<section id="english" lang="en">');
  });

  it('no carga scripts ni recursos de otros dominios', () => {
    expect(html).not.toMatch(/<script|<iframe|<img|<link/);
  });

  it('head: canonical, hreflang, description y JSON-LD válido sin cerrar el script', () => {
    const head = buildPrivacyHead(profile);
    expect(head).toContain(`<link rel="canonical" href="${PRIVACY_URL_ABS}" />`);
    expect(head).toContain('hreflang="en"');
    expect(head).toContain('name="description"');
    const json = head.match(/<script type="application\/ld\+json">(.*)<\/script>/)[1];
    expect(json).not.toContain('</');
    const graph = JSON.parse(json)['@graph'];
    expect(graph.map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList', 'FAQPage']);
  });

  it('el JSON-LD y la FAQ responden lo que preguntan los buscadores con IA', () => {
    const faq = buildPrivacyFaq();
    expect(faq.map((f) => f.question)).toEqual([
      '¿Qué datos recoge este sitio?',
      '¿Cómo ejerzo mis derechos?',
      '¿Dónde se procesan mis datos?',
      '¿Qué ley aplica?',
      '¿Cuánto duran las cookies?',
    ]);
    const page = buildPrivacyJsonLd(profile)['@graph'][0];
    expect(page).toMatchObject({ url: PRIVACY_URL_ABS, inLanguage: 'es-CL', version: '2.0' });
  });

  it('escapa el HTML y arma la página completa', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
    const page = buildPrivacyPage(profile);
    expect(page.title).toBe('Privacidad y términos de uso · Manuel Mendoza Tapia');
    expect(page.html).toBe(html);
  });

  it('spec 10: vive en privacidad/, enlaza la línea de tiempo y deja privacidad.html como redirección', () => {
    expect(PRIVACY_PATH).toBe('privacidad/index.html');
    expect(PRIVACY_URL_ABS).toBe('https://monthorum.github.io/UserCard/privacidad/');
    expect(PRIVACY_REDIRECT).toEqual(['privacidad.html', 'privacidad/']);
    expect(html).toContain('<a href="../">← Volver al portafolio</a>');
    expect(html).toContain('al pie del <a href="../">portafolio</a>');
    expect(html).toContain('<a href="../proteccion-de-datos/linea-de-tiempo/" data-testid="timeline-link">');
    expect(html).not.toContain('href="./"');
  });

  it('spec 11: la versión del aviso no se confunde con la del sitio, y el pie muestra la del sitio', () => {
    expect(html).toContain('Versión del aviso 2.0 · actualizada el');
    expect(html).toContain('data-testid="version-footer"');
    expect(html).toContain('<a href="../versiones/" data-testid="version-link">');
  });
});
