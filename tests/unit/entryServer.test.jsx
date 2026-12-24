import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { DETAIL_FILES, DIAGRAM_FILES, POST_FILES, PROJECT_FILES, evidenceFiles, render } from '../../src/entry-server.jsx';
import { buildProjectPages, loadProjects } from '../../src/lib/projects.js';
import { blogRedirects, browserScript, buildBlogPages, loadPosts, postAssets } from '../../src/lib/blog.js';
import interactiveSource from '../../src/lib/blogInteractive.js?raw';
import viewsSource from '../../src/lib/blogViews.js?raw';
import diagramCss from '../../src/styles/blog-diagramas.css?raw';
import { buildPrivacyPage } from '../../src/lib/privacy.js';
import { redirectPage } from '../../src/lib/routes.js';
import { buildHeadTags } from '../../src/lib/seo.js';
import { buildTimelinePage } from '../../src/lib/timeline.js';
import { buildVersionsPage } from '../../src/lib/versions.js';
import changelog from '../../CHANGELOG.md?raw';

describe('entry-server (prerender del build)', () => {
  const now = Date.parse('2026-12-17T12:00:00-03:00');
  const { html, head, files, pages } = render(now);

  it('dibuja el perfil completo sin navegador, con el aviso de carga en lugar de la tarjeta 3D', () => {
    expect(html).toContain(profile.name);
    for (const group of profile.skills) expect(html).toContain(group.items[0]);
    for (const job of profile.experience) expect(html).toContain(job.company);
    expect(html).toContain('Preguntas frecuentes');
    expect(html).toContain('Cargando tarjeta 3D…');
    expect(html).not.toContain('flip-button');
  });

  it('entrega las etiquetas del head y los archivos SEO generados', () => {
    expect(head).toBe(buildHeadTags(profile));
    const posts = loadPosts(POST_FILES);
    expect(Object.keys(files).slice(0, 3)).toEqual(['sitemap.xml', 'llms.txt', 'robots.txt']);
    expect(pages).toEqual({
      'privacidad/index.html': buildPrivacyPage(profile),
      'proteccion-de-datos/linea-de-tiempo/index.html': buildTimelinePage(profile, now),
      'versiones/index.html': buildVersionsPage(profile, changelog),
      ...buildBlogPages(profile, posts, postAssets(DIAGRAM_FILES, DETAIL_FILES)),
      ...buildProjectPages(
        profile,
        loadProjects(PROJECT_FILES, { profile, postSlugs: posts.map((p) => p.slug), files: evidenceFiles() }),
        posts,
      ),
    });
    expect(files['sitemap.xml']).toContain('/versiones/</loc>');
    expect(files['sitemap.xml']).toContain('/proyectos/arcade-vault/</loc>');
    expect(files['sitemap.xml']).toContain('/blog/ariane-5/</loc>');
  });

  it('spec 10: deja una redirección en cada dirección antigua .html', () => {
    const posts = loadPosts(POST_FILES);
    expect(files['privacidad.html']).toBe(redirectPage('privacidad.html', 'privacidad/'));
    for (const [oldPath, newDir] of blogRedirects(posts)) expect(files[oldPath]).toBe(redirectPage(oldPath, newDir));
    // + the CV (spec 14) + the script and styles of the blog figures (spec 16) + the views script (spec 17) + the checklist (spec 21)
    expect(Object.keys(files)).toHaveLength(3 + 1 + 1 + 4 + blogRedirects(posts).length);
  });

  it('spec 16: sirve el script y los estilos de las figuras del blog desde el mismo sitio', () => {
    expect(files['blog/interactivo.js']).toBe(browserScript(interactiveSource));
    expect(files['blog/interactivo.js']).not.toMatch(/^export /m);
    expect(files['blog/diagramas.css']).toBe(diagramCss);
    expect(files['blog/vistas.js']).toBe(browserScript(viewsSource, 'blogViews'));
    expect(files['blog/vistas.js']).toMatch(/\nblogViews\(document, window\);\n$/);
    expect(files['blog/lista.js']).toMatch(/\nblogChecklist\(document, window\);\n$/);
    expect(files['blog/lista.js']).not.toMatch(/^export /m);
    expect(files['llms.txt']).not.toContain('dynatrace-ley-ia-chile');
    expect(files['sitemap.xml']).toContain('/blog/dynatrace-ley-ia-chile/</loc>');
  });

  it('sin argumento usa la fecha del build', () => {
    expect(render().pages['proteccion-de-datos/linea-de-tiempo/index.html'].html).toContain('Situación al generar esta página');
  });
});

describe('evidencia de los proyectos (spec 12)', () => {
  it('evidenceFiles lista public/proyectos con su peso, y render falla si falta un archivo citado', async () => {
    const { mkdtemp, mkdir, writeFile } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const { tmpdir } = await import('node:os');
    const root = await mkdtemp(join(tmpdir(), 'evid-'));
    await mkdir(join(root, 'proyectos', 'x', 'sub'), { recursive: true });
    await writeFile(join(root, 'proyectos', 'x', 'a.png'), 'abc');
    await writeFile(join(root, 'proyectos', 'x', 'sub', 'b.vtt'), 'WEBVTT');
    expect(evidenceFiles(root)).toEqual({ 'proyectos/x/a.png': 3, 'proyectos/x/sub/b.vtt': 6 });
    expect(() => render(Date.now(), {})).toThrow(/falta public\/proyectos\/arcade-vault\/fps-antes-y-despues\.png/);
  });
});
