import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { POST_FILES, render } from '../../src/entry-server.jsx';
import { blogRedirects, buildBlogPages, loadPosts } from '../../src/lib/blog.js';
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
      ...buildBlogPages(profile, posts),
    });
    expect(files['sitemap.xml']).toContain('/versiones/</loc>');
    expect(files['sitemap.xml']).toContain('/blog/ariane-5/</loc>');
  });

  it('spec 10: deja una redirección en cada dirección antigua .html', () => {
    const posts = loadPosts(POST_FILES);
    expect(files['privacidad.html']).toBe(redirectPage('privacidad.html', 'privacidad/'));
    for (const [oldPath, newDir] of blogRedirects(posts)) expect(files[oldPath]).toBe(redirectPage(oldPath, newDir));
    expect(Object.keys(files)).toHaveLength(3 + 1 + blogRedirects(posts).length);
  });

  it('sin argumento usa la fecha del build', () => {
    expect(render().pages['proteccion-de-datos/linea-de-tiempo/index.html'].html).toContain('Situación al generar esta página');
  });
});
