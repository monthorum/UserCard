import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { POST_FILES, render } from '../../src/entry-server.jsx';
import { buildBlogPages, loadPosts } from '../../src/lib/blog.js';
import { buildPrivacyPage } from '../../src/lib/privacy.js';
import { buildHeadTags } from '../../src/lib/seo.js';

describe('entry-server (prerender del build)', () => {
  const { html, head, files, pages } = render();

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
    expect(Object.keys(files)).toEqual(['sitemap.xml', 'llms.txt', 'robots.txt']);
    expect(pages).toEqual({ 'privacidad.html': buildPrivacyPage(profile), ...buildBlogPages(profile, loadPosts(POST_FILES)) });
    expect(files['sitemap.xml']).toContain('/blog/ariane-5.html');
  });
});
