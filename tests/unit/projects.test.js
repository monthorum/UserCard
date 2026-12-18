import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { PROJECT_FILES, evidenceFiles } from '../../src/entry-server.jsx';
import { headTags } from '../../src/lib/blog.js';
import {
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  PENDING,
  PROJECTS_URL,
  SECTIONS,
  buildProjectHtml,
  buildProjectJsonLd,
  buildProjectPage,
  buildProjectPages,
  buildProjectsIndex,
  loadProjects,
  splitSections,
  validateProject,
} from '../../src/lib/projects.js';
import { buildLlmsTxt, buildSitemap } from '../../src/lib/seo.js';
import { validateProfile } from '../../src/lib/validateProfile.js';

const BODY = SECTIONS.map((t) => `## ${t}\n\nTexto de ${t}.`).join('\n\n');
const PROFILE = {
  projects: [
    {
      name: 'Proyecto A',
      period: '2026',
      description: 'Desc A',
      tech: ['Playwright', 'k6'],
      url: 'https://github.com/x/a',
      page: 'proyecto-a',
    },
    { name: 'Proyecto B', period: '2025', description: 'Desc B', tech: ['Ollama'] },
  ],
  name: 'Manuel Mendoza Tapia',
};
const META = {
  proyecto: 'Proyecto A',
  titulo: 'Proyecto A: título SEO',
  descripcion: 'Una descripción de proyecto con más de cincuenta caracteres para Google.',
  rol: 'Diseñé el flujo.',
  estado: 'prototipo',
  repositorio: 'https://github.com/x/a',
  fecha: '2026-12-18',
  blog: ['ariane-5'],
  metricas: [{ nombre: 'FPS', valor: '30 → 40', como: 'Playwright con CPU ×4' }],
  evidencia: [
    { tipo: 'imagen', archivo: 'grafico.png', ancho: 1200, alto: 600, titulo: 'Gráfico', descripcion: 'Barras.' },
    {
      tipo: 'video',
      archivo: 'demo.mp4',
      portada: 'demo-portada.png',
      subtitulos: 'demo.vtt',
      duracion: 'PT12S',
      ancho: 960,
      alto: 600,
      titulo: 'Demo',
      descripcion: 'Se arrastra.',
    },
  ],
};
const FILES = {
  'proyectos/proyecto-a/grafico.png': 1000,
  'proyectos/proyecto-a/demo.mp4': 2000,
  'proyectos/proyecto-a/demo-portada.png': 500,
  'proyectos/proyecto-a/demo.vtt': 100,
};
const CONTEXT = { profile: PROFILE, postSlugs: ['ariane-5'], files: FILES };
const md = (meta, body = BODY) => `---\n${JSON.stringify(meta)}\n---\n${body}`;
const page = (meta = META, body = BODY) => ({ meta, body, file: 'proyecto-a.md' });
const POSTS = [{ slug: 'ariane-5', title: 'Ariane 5' }];

describe('páginas de proyecto: validación (spec 12)', () => {
  it('una página completa no tiene errores', () => {
    expect(validateProject(page(), CONTEXT)).toEqual([]);
  });

  it('splitSections separa los ## en título y markdown', () => {
    expect(splitSections('intro\n## Uno\n\na\n\n## Dos\nb')).toEqual([
      { title: 'Uno', markdown: 'a' },
      { title: 'Dos', markdown: 'b' },
    ]);
  });

  it('explica cada problema del frontmatter, las secciones y la evidencia', () => {
    const bad = {
      proyecto: 'No existe',
      descripcion: 'corta',
      estado: 'listo',
      fecha: '18-12-2026',
      metricas: [{ nombre: 'x' }],
      blog: ['otro'],
      evidencia: [
        { tipo: 'gif', archivo: 'X.GIF' },
        { tipo: 'imagen', archivo: 'falta.jpg', ancho: 0, titulo: 'T', descripcion: 'D' },
        {
          tipo: 'video',
          archivo: 'v.webm',
          portada: 'p.jpg',
          subtitulos: 's.srt',
          duracion: '12s',
          ancho: 1,
          alto: 1,
          titulo: 'T',
          descripcion: 'D',
        },
      ],
    };
    const errors = validateProject({ meta: bad, body: '## Otra\n\nx', file: 'Mal_Nombre.md' }, CONTEXT);
    const has = (text) =>
      expect(
        errors.some((e) => e.includes(text)),
        text,
      ).toBe(true);
    has('el nombre del archivo debe ser minúsculas-con-guiones');
    has('"proyecto" debe ser el nombre exacto');
    has('"descripcion" debe tener entre 50 y 160');
    has('falta "rol"');
    has('"estado" debe ser uno de');
    has('"fecha" (última revisión)');
    has('metricas[0] necesita nombre, valor y como');
    has('el artículo "otro" no existe');
    has('las secciones deben ser, en orden');
    has('evidencia[0]: "tipo" debe ser imagen o video');
    has('evidencia[0]: falta "titulo" o "descripcion"');
    has('evidencia[0]: "X.GIF" debe ser un .png, .mp4 o .vtt');
    has('evidencia[0]: "ancho" y "alto"');
    has('evidencia[1]: "falta.jpg" debe ser');
    has('evidencia[1]: una imagen es .png');
    has('evidencia[2]: un video es .mp4');
    has('evidencia[2]: "portada" es un .png');
    has('evidencia[2]: "subtitulos" es un .vtt');
    has('evidencia[2]: "duracion" en formato ISO 8601');
  });

  it('los campos ausentes cuentan como inválidos, no rompen la validación', () => {
    const meta = {
      ...META,
      fecha: undefined,
      evidencia: [
        { tipo: 'imagen', titulo: 'T', descripcion: 'D', ancho: 1, alto: 1 },
        { tipo: 'video', titulo: 'T', descripcion: 'D', ancho: 1, alto: 1 },
      ],
    };
    const errors = validateProject(page(meta), CONTEXT);
    expect(errors).toContain('proyecto-a.md: "fecha" (última revisión) debe ser AAAA-MM-DD');
    expect(errors).toContain('proyecto-a.md: evidencia[0]: una imagen es .png en escala de grises');
    for (const text of ['un video es .mp4', '"portada" es un .png', '"subtitulos" es un .vtt', '"duracion" en formato ISO 8601'])
      expect(
        errors.some((e) => e.startsWith('proyecto-a.md: evidencia[1]: ') && e.includes(text)),
        text,
      ).toBe(true);
    expect(errors.some((e) => e.includes('"undefined" debe ser un .png'))).toBe(true);
  });

  it('exige que profile.json apunte a la página y que existan y pesen poco los archivos', () => {
    const otherSlug = {
      profile: { ...PROFILE, projects: [{ ...PROFILE.projects[0], page: 'otro' }, PROFILE.projects[1]] },
      postSlugs: [],
      files: FILES,
    };
    expect(validateProject(page({ ...META, blog: [] }), otherSlug)).toEqual([
      'proyecto-a.md: en profile.json, "Proyecto A" debe tener "page": "proyecto-a"',
    ]);
    const heavy = {
      ...CONTEXT,
      files: { ...FILES, 'proyectos/proyecto-a/grafico.png': MAX_IMAGE_BYTES + 1, 'proyectos/proyecto-a/demo.mp4': MAX_VIDEO_BYTES + 1 },
    };
    expect(validateProject(page(), heavy)).toEqual([
      'proyecto-a.md: evidencia[0]: grafico.png pesa más de 400 kB',
      'proyecto-a.md: evidencia[1]: demo.mp4 pesa más de 5 MB',
    ]);
    const missing = { ...CONTEXT, files: {} };
    expect(validateProject(page(), missing)).toContain('proyecto-a.md: evidencia[1]: falta public/proyectos/proyecto-a/demo.vtt');
    expect(validateProject(page({ ...META, metricas: undefined, blog: undefined, evidencia: undefined }), CONTEXT)).toEqual([]);
  });

  it('loadProjects ordena como profile.json y falla con todos los errores juntos', () => {
    const second = { ...PROFILE.projects[1], page: 'proyecto-b' };
    const ctx = { ...CONTEXT, profile: { ...PROFILE, projects: [PROFILE.projects[0], second] } };
    const metaB = { ...META, proyecto: 'Proyecto B', repositorio: undefined, evidencia: [] };
    const loaded = loadProjects({ 'x/proyecto-b.md': md(metaB), 'x/proyecto-a.md': md(META) }, ctx);
    expect(loaded.map((p) => [p.slug, p.project.name])).toEqual([
      ['proyecto-a', 'Proyecto A'],
      ['proyecto-b', 'Proyecto B'],
    ]);
    expect(() => loadProjects({}, ctx)).toThrow(
      /Proyectos inválidos:\nprofile.json: "Proyecto A" apunta a la página "proyecto-a", pero falta content\/proyectos\/proyecto-a.md/,
    );
  });

  it('el contenido real del repositorio es válido', () => {
    const posts = readdirSync('content/investigacion').map((f) => f.replace(/\.md$/, ''));
    const loaded = loadProjects(PROJECT_FILES, { profile, postSlugs: posts, files: evidenceFiles() });
    expect(loaded.map((p) => p.slug)).toEqual(profile.projects.filter((p) => p.page).map((p) => p.page));
  });
});

describe('evidencia publicada (spec 12)', () => {
  const root = 'public/proyectos';
  const all = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else all.push(path);
    }
  };
  walk(root);

  it('las imágenes son PNG en escala de grises (blanco y negro del sitio)', () => {
    const pngs = all.filter((f) => f.endsWith('.png'));
    expect(pngs.length).toBeGreaterThan(0);
    for (const file of pngs) {
      const bytes = readFileSync(file);
      expect(bytes.subarray(1, 4).toString(), file).toBe('PNG');
      // IHDR color type (byte 25): 0 = gray, 4 = gray + alpha.
      expect([0, 4], file).toContain(bytes[25]);
    }
  });

  it('cada video tiene sus subtítulos WebVTT y nada pesa más del límite', () => {
    for (const file of all.filter((f) => f.endsWith('.mp4'))) {
      expect(statSync(file).size, file).toBeLessThanOrEqual(MAX_VIDEO_BYTES);
      const vtt = readFileSync(file.replace(/\.mp4$/, '.vtt'), 'utf8');
      expect(vtt.startsWith('WEBVTT\n'), file).toBe(true);
      expect(vtt).toMatch(/\d\d:\d\d:\d\d\.\d{3} --> /);
    }
    for (const file of all.filter((f) => f.endsWith('.png'))) expect(statSync(file).size, file).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
  });
});

describe('páginas de proyecto: HTML y SEO (spec 12)', () => {
  const [loaded] = loadProjects({ 'x/proyecto-a.md': md(META) }, CONTEXT);

  it('muestra encabezado, índice, las secciones, la evidencia, las métricas y los relacionados', () => {
    const html = buildProjectHtml(PROFILE, loaded, POSTS);
    expect(html).toContain('<a href="../../">Portafolio</a> / <a href="../">Proyectos</a> / <span aria-current="page">Proyecto A</span>');
    expect(html).toContain('<span class="tag">prototipo</span>');
    expect(html).toContain('<a href="https://github.com/x/a" target="_blank" rel="noopener noreferrer">Repositorio ↗</a>');
    expect(html).toContain('<p><strong>Rol:</strong> Diseñé el flujo.</p>');
    for (const t of SECTIONS) expect(html).toContain(`<h2>${t}</h2>`);
    expect(html).toContain('<section id="como-trabaje-metodologia-agentica-y-decisiones">');
    expect(html).toContain('<img src="./grafico.png" alt="Barras." width="1200" height="600" loading="lazy" decoding="async" />');
    expect(html).toContain('<video controls preload="none" playsinline width="960" height="600" poster="./demo-portada.png"');
    expect(html).toContain('<track kind="captions" srclang="es" label="Español" src="./demo.vtt" default />');
    expect(html).toContain('<dt>FPS</dt><dd>30 → 40</dd><dd class="muted">Playwright con CPU ×4</dd>');
    expect(html).toContain('<a href="../../blog/ariane-5/">Ariane 5</a>');
    expect(html).toContain('data-testid="version-footer"');
    expect(html).not.toMatch(/<script/);
  });

  it('una sección vacía dice "Pendiente de evidencia"; sin evidencia, métricas, repositorio ni relacionados no los muestra', () => {
    const empty = SECTIONS.map((t) => `## ${t}\n`).join('\n');
    const [bare] = loadProjects(
      { 'x/proyecto-a.md': md({ ...META, repositorio: undefined, metricas: [], evidencia: [], blog: [] }, empty) },
      CONTEXT,
    );
    const html = buildProjectHtml(PROFILE, bare);
    expect(html.match(new RegExp(`<p class="muted">${PENDING}</p>`, 'g'))).toHaveLength(SECTIONS.length);
    expect(html).not.toContain('galeria');
    expect(html).not.toContain('metricas');
    expect(html).not.toContain('Repositorio');
    expect(html).not.toContain('Artículos relacionados');
    const undef = { ...bare, evidencia: undefined, blog: undefined };
    expect(buildProjectHtml(PROFILE, undef, POSTS)).not.toContain('Artículos relacionados');
    expect(buildProjectJsonLd(PROFILE, undef)['@graph'][0].video).toBeUndefined();
    expect(buildProjectPage(PROFILE, undef).head).toContain('og.png');
    const page = buildProjectPage(PROFILE, bare);
    expect(page.head).toContain('<meta property="og:image" content="https://monthorum.github.io/UserCard/og.png" />');
    expect(buildProjectJsonLd(PROFILE, bare)['@graph'][0]['@type']).toBe('CreativeWork');
    expect(buildProjectJsonLd(PROFILE, bare)['@graph'][0].video).toBeUndefined();
  });

  it('SEO propio: título, descripción, imagen del proyecto, JSON-LD con repositorio y VideoObject', () => {
    const p = buildProjectPage(PROFILE, loaded, POSTS);
    expect(p.title).toBe('Proyecto A: título SEO · Manuel Mendoza Tapia');
    expect(p.head).toContain('<link rel="canonical" href="https://monthorum.github.io/UserCard/proyectos/proyecto-a/" />');
    expect(p.head).toContain(`<meta name="description" content="${META.descripcion}" />`);
    expect(p.head).toContain(
      '<meta property="og:image" content="https://monthorum.github.io/UserCard/proyectos/proyecto-a/grafico.png" />',
    );
    const [work, crumbs] = buildProjectJsonLd(PROFILE, loaded)['@graph'];
    expect(work).toMatchObject({
      '@type': ['CreativeWork', 'SoftwareSourceCode'],
      codeRepository: 'https://github.com/x/a',
      creativeWorkStatus: 'prototipo',
      dateModified: '2026-12-18',
      keywords: 'Playwright, k6',
    });
    expect(work.video).toEqual([
      {
        '@type': 'VideoObject',
        name: 'Demo',
        description: 'Se arrastra.',
        thumbnailUrl: 'https://monthorum.github.io/UserCard/proyectos/proyecto-a/demo-portada.png',
        contentUrl: 'https://monthorum.github.io/UserCard/proyectos/proyecto-a/demo.mp4',
        uploadDate: '2026-12-18',
        duration: 'PT12S',
        inLanguage: 'es-CL',
      },
    ]);
    expect(crumbs.itemListElement.map((i) => i.name)).toEqual(['Portafolio', 'Proyectos', 'Proyecto A']);
  });

  it('el índice lista todos los proyectos de profile.json y enlaza solo los que tienen página', () => {
    const index = buildProjectsIndex(PROFILE, [loaded]);
    expect(index.html).toContain('<h2><a href="./proyecto-a/">Proyecto A</a></h2>');
    expect(index.html).toContain('<h2>Proyecto B</h2>');
    expect(index.html).toContain('Página de detalle en preparación: pendiente de evidencia.');
    expect(index.html).toContain('1 de 2 con página de detalle');
    expect(index.head).toContain(`<link rel="canonical" href="${PROJECTS_URL}" />`);
    expect(Object.keys(buildProjectPages(PROFILE, [loaded], POSTS))).toEqual(['proyectos/index.html', 'proyectos/proyecto-a/index.html']);
  });

  it('sitemap y llms.txt incluyen las páginas de proyecto', () => {
    const sitemap = buildSitemap(PROFILE.projects.length ? { ...profile } : profile, [], null, [loaded]);
    expect(sitemap).toContain('<loc>https://monthorum.github.io/UserCard/proyectos/</loc><lastmod>2026-12-18</lastmod>');
    expect(sitemap).toContain('<loc>https://monthorum.github.io/UserCard/proyectos/proyecto-a/</loc><lastmod>2026-12-18</lastmod>');
    expect(buildSitemap(profile)).not.toContain('proyectos');
    const llms = buildLlmsTxt(profile);
    expect(llms).toContain('[Cómo se hizo](https://monthorum.github.io/UserCard/proyectos/arcade-vault/)');
    expect(llms).toContain('- Agente local de monitoreo para Linux:');
  });

  it('headTags acepta una imagen propia y validateProfile revisa "page"', () => {
    expect(headTags({ url: 'u', title: 't', description: 'd', type: 'article', jsonLd: {}, image: 'https://x/i.png' })).toContain(
      '<meta property="og:image" content="https://x/i.png" />',
    );
    const bad = structuredClone(profile);
    bad.projects[0].page = 'Mal Slug';
    expect(validateProfile(bad)).toContain('projects[0].page debe ser minúsculas-con-guiones');
  });
});
