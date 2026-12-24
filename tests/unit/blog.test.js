import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { POST_FILES } from '../../src/entry-server.jsx';
import {
  AI_NOTE,
  BANNED_WORDS,
  BLOG_PURPOSE,
  allTags,
  buildBlogIndex,
  buildBlogPages,
  buildPostPage,
  buildTagPage,
  blogRedirects,
  loadPosts,
  parsePost,
  renderMarkdown,
  validatePost,
} from '../../src/lib/blog.js';

const post = (meta, body = 'Texto.') =>
  `---\n${Object.entries(meta)
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? `'${v}'` : JSON.stringify(v)}`)
    .join('\n')}\n---\n${body}\n`;
const valid = {
  slug: 'mi-post',
  title: 'Mi post',
  description: 'Una descripción.',
  date: '2026-12-16',
  tags: ['istqb'],
  aiAssisted: true,
  sources: [{ title: 'Fuente', url: 'https://example.org/' }],
};
const errorsOf = (meta, body) => validatePost(parsePost(post(meta, body), 'x.md'));

describe('blog: contenido real (content/investigacion)', () => {
  const posts = loadPosts(POST_FILES);

  it('trae los 9 artículos válidos, ordenados del más nuevo al más viejo', () => {
    expect(posts.map((p) => p.slug).sort()).toEqual(
      [
        'agentes-ia-en-qa',
        'ariane-5',
        'caja-blanca-y-experiencia',
        'dynatrace-ley-ia-chile',
        'estimacion-y-riesgos',
        'niveles-y-defectos',
        'probar-una-oferta-laboral',
        'siete-principios',
        'tecnicas-caja-negra',
      ].sort(),
    );
    for (let i = 1; i < posts.length; i++) expect(posts[i - 1].date >= posts[i].date).toBe(true);
  });

  it('cada artículo dice para quién es y cómo aplicarlo con IA, y no nombra las herramientas de origen', () => {
    for (const p of posts) {
      expect(p.body).toContain('**Para quién es:**');
      expect(p.body).toContain('## Aplicarlo con IA, con criterio');
      expect(p.body).not.toMatch(/gamma|chatgpt|udemy/i);
    }
  });

  it('el título del caso Ariane 5 es profesional', () => {
    const ariane = posts.find((p) => p.slug === 'ariane-5');
    expect(ariane.title).toBe('Ariane 5, vuelo 501: análisis de una falla de integración de software');
    expect(ariane.body).toContain('entero de 16 bits con signo');
  });
});

describe('blog: validación del frontmatter y del tono', () => {
  it('un artículo completo no tiene errores', () => {
    expect(errorsOf(valid)).toEqual([]);
  });

  it('exige cada campo', () => {
    expect(errorsOf({})).toEqual([
      'x.md: falta "slug"',
      'x.md: falta "title"',
      'x.md: falta "description"',
      'x.md: falta "date"',
      'x.md: falta "tags"',
      'x.md: falta "aiAssisted"',
      'x.md: falta "sources"',
    ]);
  });

  it.each([
    [{ slug: 'Mal Slug' }, 'el slug "Mal Slug" debe ser minúsculas-con-guiones'],
    [{ date: '16-12-2026' }, 'la fecha "16-12-2026" debe ser AAAA-MM-DD'],
    [{ date: '2026-13-45' }, 'la fecha "2026-13-45" debe ser AAAA-MM-DD'],
    [{ tags: [] }, '"tags" debe ser una lista'],
    [{ tags: 'istqb' }, '"tags" debe ser una lista'],
    [{ tags: ['Con Espacio'] }, '"tags" debe ser una lista'],
    [{ aiAssisted: 'sí' }, '"aiAssisted" debe ser true o false'],
    [{ sources: [] }, '"sources" debe tener al menos una fuente'],
    [{ sources: [{ title: 'sin url' }] }, '"sources" debe tener al menos una fuente'],
    [{ sources: [null] }, '"sources" debe tener al menos una fuente'],
    [{ sources: 'texto' }, '"sources" debe tener al menos una fuente'],
  ])('rechaza %j', (change, message) => {
    expect(errorsOf({ ...valid, ...change }).join('\n')).toContain(message);
  });

  it.each(BANNED_WORDS)('rechaza la palabra "%s", pero no palabras que la contienen', (word) => {
    expect(errorsOf(valid, `Esto es ${word}.`)).toEqual([`x.md: usa la palabra "${word}" (tono del blog, spec 08)`]);
    expect(errorsOf(valid, `Una palabra como sim${word}ificar o x${word}x no cuenta.`)).toEqual([]);
  });

  it('sin frontmatter falla con un mensaje claro; un frontmatter vacío cuenta como sin campos', () => {
    expect(() => parsePost('Solo texto', 'y.md')).toThrow('y.md: falta el frontmatter entre líneas ---');
    expect(parsePost('---\n\n---\nTexto', 'z.md').meta).toEqual({});
  });

  it('loadPosts junta los errores, detecta slugs repetidos y ordena por fecha y título', () => {
    expect(() => loadPosts({ 'a/uno.md': post(valid), 'a/dos.md': post(valid) })).toThrow('dos.md: el slug "mi-post" está repetido');
    expect(() => loadPosts({ 'a/mal.md': post({ ...valid, date: 'ayer' }) })).toThrow('Blog inválido:\nmal.md: la fecha');
    const posts = loadPosts({
      'b.md': post({ ...valid, slug: 'b', title: 'Beta', date: '2026-01-01' }),
      'a.md': post({ ...valid, slug: 'a', title: 'Alfa', date: '2026-01-01' }),
      'c.md': post({ ...valid, slug: 'c', title: 'Gama', date: '2026-02-01' }),
    });
    expect(posts.map((p) => p.slug)).toEqual(['c', 'a', 'b']);
  });
});

describe('blog: Markdown seguro', () => {
  it('escapa el HTML crudo (sin XSS ni recursos externos)', () => {
    const html = renderMarkdown('Hola <script>alert(1)</script> <img src="https://x.test/a.png">\n\n<iframe src="x"></iframe>');
    expect(html).not.toMatch(/<script|<img|<iframe/);
    expect(html).toContain('&lt;script&gt;');
  });

  it('da id a los títulos y abre los enlaces externos en una pestaña segura', () => {
    const html = renderMarkdown(
      '## 2. Análisis de **valores** límite\n\n[ISTQB](https://www.istqb.org/ "oficial") y [interno](./otro.html)',
    );
    expect(html).toContain('<h2 id="2-analisis-de-valores-limite">2. Análisis de <strong>valores</strong> límite</h2>');
    expect(html).toContain('<a href="https://www.istqb.org/" title="oficial" target="_blank" rel="noopener noreferrer">ISTQB</a>');
    expect(html).toContain('<a href="./otro.html">interno</a>');
  });

  it('dibuja tablas y bloques de código', () => {
    const html = renderMarkdown('| a | b |\n|---|---|\n| 1 | 2 |\n\n```ts\nconst x = 1;\n```');
    expect(html).toContain('<table>');
    expect(html).toContain('<code class="language-ts">');
  });
});

describe('blog: páginas', () => {
  const posts = loadPosts({
    'a.md': post({ ...valid, slug: 'a', title: 'Alfa', date: '2026-03-01', tags: ['istqb', 'riesgos'] }),
    'b.md': post({ ...valid, slug: 'b', title: 'Beta', date: '2026-02-01', aiAssisted: false }),
    'c.md': post({ ...valid, slug: 'c', title: 'Gama <b>', date: '2026-01-01' }),
  });
  const jsonLd = (head) => JSON.parse(head.match(/<script type="application\/ld\+json">(.*)<\/script>/)[1])['@graph'];

  it('el índice lista todos los artículos con la línea de propósito y su JSON-LD Blog', () => {
    const page = buildBlogIndex(profile, posts);
    expect(page.html.match(/data-testid="post-card"/g)).toHaveLength(3);
    expect(page.html).toContain(BLOG_PURPOSE);
    expect(page.html).toContain('Gama &lt;b&gt;');
    expect(page.html.match(/Asistido con IA/g)).toHaveLength(2);
    const [blog, crumbs] = jsonLd(page.head);
    expect(blog['@type']).toBe('Blog');
    expect(blog.blogPost.map((p) => p.headline)).toEqual(['Alfa', 'Beta', 'Gama <b>']);
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(page.head).toContain('<link rel="canonical" href="https://monthorum.github.io/UserCard/blog/" />');
    expect(blog.blogPost[0].url).toBe('https://monthorum.github.io/UserCard/blog/a/');
    // Spec 10: folder routes, relative to blog/, and a link to the law timeline.
    expect(page.html).toContain('<h2><a href="./a/">Alfa</a></h2>');
    expect(page.html).toContain('<a href="./etiqueta/istqb/">#istqb</a>');
    expect(page.html).toContain('<a href="../proteccion-de-datos/linea-de-tiempo/" data-testid="timeline-link">');
    expect(page.html).toContain('<a href="../privacidad/">Privacidad y términos</a>');
    expect(page.html).toContain('<a href="../">← Volver al portafolio</a>');
    expect(page.head).toContain('content="index, follow, max-image-preview:large"');
    expect(page.html).toContain('<a href="../versiones/" data-testid="version-link">');
  });

  it('cada artículo: BlogPosting con autor y fuentes, nota de IA solo si corresponde, y navegación', () => {
    const first = buildPostPage(profile, posts, posts[0]);
    const [article] = jsonLd(first.head);
    expect(article).toMatchObject({ '@type': 'BlogPosting', headline: 'Alfa', datePublished: '2026-03-01', keywords: 'istqb, riesgos' });
    expect(article.author.name).toBe(profile.name);
    expect(article.citation).toEqual([{ '@type': 'CreativeWork', name: 'Fuente', url: 'https://example.org/' }]);
    expect(first.html).toContain(`<p class="ai-note muted" data-testid="ai-note">${AI_NOTE}</p>`);
    expect(first.html).toContain('<a href="../b/" rel="prev">← Beta</a>');
    expect(first.head).toContain('<link rel="canonical" href="https://monthorum.github.io/UserCard/blog/a/" />');
    expect(first.html).toContain('<a href="../../">Portafolio</a> / <a href="../">Blog</a>');
    expect(first.html).toContain('<a href="../etiqueta/riesgos/">#riesgos</a>');
    expect(first.html).toContain('<a href="../../versiones/" data-testid="version-link">');
    expect(first.html).not.toContain('rel="next"');
    expect(first.head).toContain('content="article"');
    const middle = buildPostPage(profile, posts, posts[1]);
    expect(middle.html).not.toContain('ai-note');
    expect(middle.html).toContain('rel="next">Alfa →</a>');
    const alone = loadPosts({ 'a.md': post(valid) });
    expect(buildPostPage(profile, alone, alone[0]).html).not.toContain('post-nav');
  });

  it('las páginas de etiqueta muestran solo sus artículos', () => {
    const page = buildTagPage(profile, posts, 'riesgos');
    expect(page.html.match(/data-testid="post-card"/g)).toHaveLength(1);
    expect(page.title).toBe(`#riesgos · Blog de investigación QA · ${profile.name}`);
    expect(jsonLd(page.head)[0]['@type']).toBe('CollectionPage');
    // Spec 10: short lists that repeat the summaries stay out of Google, but their links are followed.
    expect(page.head).toContain('<meta name="robots" content="noindex, follow" />');
    expect(page.head).toContain('<link rel="canonical" href="https://monthorum.github.io/UserCard/blog/etiqueta/riesgos/" />');
    expect(page.html).toContain('<h2><a href="../../a/">Alfa</a></h2>');
    expect(page.html).toContain('<a href="../istqb/">#istqb</a>');
    expect(page.html).toContain('<a href="../../">← Volver al blog</a>');
    expect(page.html).toContain('<a href="../../../">Volver al portafolio</a>');
    expect(page.html).toContain('<a href="../../../versiones/" data-testid="version-link">');
  });

  it('buildBlogPages arma el índice, un archivo por artículo y uno por etiqueta', () => {
    expect(allTags(posts)).toEqual(['istqb', 'riesgos']);
    expect(Object.keys(buildBlogPages(profile, posts))).toEqual([
      'blog/index.html',
      'blog/a/index.html',
      'blog/b/index.html',
      'blog/c/index.html',
      'blog/etiqueta/istqb/index.html',
      'blog/etiqueta/riesgos/index.html',
    ]);
  });

  it('spec 10: cada dirección antigua .html apunta a su carpeta nueva', () => {
    expect(blogRedirects(posts)).toEqual([
      ['blog/a.html', 'blog/a/'],
      ['blog/b.html', 'blog/b/'],
      ['blog/c.html', 'blog/c/'],
      ['blog/etiqueta-istqb.html', 'blog/etiqueta/istqb/'],
      ['blog/etiqueta-riesgos.html', 'blog/etiqueta/riesgos/'],
    ]);
  });
});
