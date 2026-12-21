import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { DETAIL_FILES, DIAGRAM_FILES, POST_FILES } from '../../src/entry-server.jsx';
import {
  BADGES,
  documentSheet,
  INDEX_MIN_SECTIONS,
  badges,
  browserScript,
  buildBlogPages,
  buildPostPage,
  loadPosts,
  parsePost,
  postAssets,
  renderMarkdown,
  reportUrl,
  validatePost,
} from '../../src/lib/blog.js';
import { sourceHash } from '../../src/lib/blogFigures.js';
import { BLOG_LEGISLATION, LEY_21719_VIGENCIA, REPO_URL } from '../../src/lib/legal.js';
import { buildLlmsTxt, buildSitemap } from '../../src/lib/seo.js';

const yaml = (meta) =>
  Object.entries(meta)
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? `'${v}'` : JSON.stringify(v)}`)
    .join('\n');
const file = (meta, body = 'Texto.') => `---\n${yaml(meta)}\n---\n${body}\n`;
const base = {
  slug: 'analisis',
  title: 'Un análisis',
  description: 'Una descripción.',
  date: '2026-12-21',
  tags: ['normativa'],
  aiAssisted: true,
  sources: [{ title: 'Fuente', url: 'https://example.org/' }],
};
const review = {
  ...base,
  updated: '2026-12-22',
  version: '1.1',
  review: 'abierta',
  image: 'og.png',
  legislation: ['ley-21719'],
  mentions: [{ name: 'Dynatrace', url: 'https://www.dynatrace.com/' }],
  faq: [{ q: '¿Qué cambia?', a: 'La ley <nueva>.' }],
  changes: [
    { version: '1.1', date: '2026-12-22', note: 'Corrige <una> fecha.' },
    { version: '1.0', date: '2026-12-21', note: 'Primera versión.' },
  ],
};
const without = (meta, key) => Object.fromEntries(Object.entries(meta).filter(([k]) => k !== key));
const errorsOf = (meta, body) => validatePost(parsePost(file(meta, body), 'x.md'));
const FLOW = 'flowchart TD\n  A --> B';
const sections = Array.from({ length: INDEX_MIN_SECTIONS }, (_, i) => `## Sección ${i + 1}\n\nTexto ✅ y 🟡.`).join('\n\n');
const BODY = `${sections}\n\n| Dato | Estado |\n|---|---|\n| **Multa** | ✅ |\n\n\`\`\`mermaid\n${FLOW}\n\`\`\`\n\n\`\`\`js\nconst x = 1;\n\`\`\``;
const ASSETS = {
  diagrams: [`<!-- fuente-sha256: ${sourceHash(FLOW)} -->\n<svg viewBox="0 0 1 1"></svg>`],
  details: { flows: [{ name: 'otro', nodes: { A: { t: 'Paso </script> A' } } }], timeline: [], pieNames: {} },
};
const jsonLd = (head) => JSON.parse(head.match(/<script type="application\/ld\+json">(.*)<\/script>/)[1])['@graph'];

describe('blog en revisión abierta: validación (spec 16)', () => {
  it('acepta los campos nuevos y siguen siendo opcionales', () => {
    expect(errorsOf(review)).toEqual([]);
    expect(errorsOf(base)).toEqual([]);
  });

  it.each([
    [{ version: '1' }, '"version" debe tener la forma N.N'],
    [{ updated: '2026-12-01' }, '"updated" debe ser AAAA-MM-DD y no anterior a "date"'],
    [{ updated: '2026-02-31x' }, '"updated" debe ser AAAA-MM-DD'],
    [{ updated: '2026-13-40' }, '"updated" debe ser AAAA-MM-DD'],
    [{ review: 'cerrada' }, '"review" debe ser abierta o validada'],
    [{ faq: [] }, '"faq" debe ser una lista de preguntas con q y a'],
    [{ faq: [null] }, '"faq" debe ser una lista'],
    [{ faq: [{ q: 'sin respuesta' }] }, '"faq" debe ser una lista'],
    [{ faq: 'texto' }, '"faq" debe ser una lista'],
    [{ legislation: ['ley-1'] }, `"legislation" solo admite ${Object.keys(BLOG_LEGISLATION).join(', ')}`],
    [{ legislation: 'ley-21719' }, '"legislation" solo admite'],
    [{ mentions: [{ name: 'X', url: 'http://x.cl' }] }, '"mentions" debe ser una lista con name y url https'],
    [{ mentions: [{ name: 'X' }] }, '"mentions" debe ser una lista'],
    [{ mentions: [null] }, '"mentions" debe ser una lista'],
    [{ mentions: 'x' }, '"mentions" debe ser una lista'],
    [{ image: '../og.png' }, '"image" debe ser un .png de la carpeta del artículo'],
    [{ changes: [] }, '"changes" debe ser una lista con version, date y note, y empezar por la versión actual'],
    [{ changes: 'x' }, '"changes" debe ser una lista'],
    [{ changes: [null] }, '"changes" debe ser una lista'],
    [{ changes: [{ version: '1.0', date: '2026-12-21', note: 'x' }] }, '"changes" debe ser una lista'],
    [{ changes: [{ version: 'uno', date: '2026-12-21', note: 'x' }] }, '"changes" debe ser una lista'],
    [{ changes: [{ version: '1.1', date: '2026-12-01', note: 'x' }] }, '"changes" debe ser una lista'],
    [{ changes: [{ version: '1.1', note: 'x' }] }, '"changes" debe ser una lista'],
    [{ changes: [{ version: '1.1', date: '2026-12-22' }] }, '"changes" debe ser una lista'],
  ])('rechaza %j', (change, message) => {
    expect(errorsOf({ ...review, ...change }).join('\n')).toContain(message);
  });

  it('las preguntas frecuentes también respetan el tono del blog', () => {
    expect(errorsOf({ ...review, faq: [{ q: '¿Es simple?', a: 'Sí.' }] })).toEqual([
      'x.md: usa la palabra "simple" (tono del blog, spec 08)',
    ]);
    expect(errorsOf({ ...review, faq: [{ a: 'Es simple.' }] }).join('\n')).toContain('"simple"');
    expect(errorsOf({ ...review, faq: [{ q: '¿Es simple?' }] }).join('\n')).toContain('"simple"');
  });
});

describe('blog en revisión abierta: página (spec 16)', () => {
  const posts = loadPosts({ 'a.md': file(review, BODY), 'b.md': file({ ...base, slug: 'otro', title: 'Otro', date: '2026-01-01' }) });
  const [post] = posts;
  const page = buildPostPage(profile, posts, post, ASSETS);

  it('muestra el aviso de revisión con versión, fecha, plazo y cómo reportar', () => {
    expect(page.html).toContain('Análisis en revisión abierta · v1.1 · vigente al 22 de diciembre de 2026.');
    expect(page.html).toContain('plazo de 7 días');
    expect(page.html).toContain('<a href="../../privacidad/">contacto del sitio</a>');
    expect(page.html).toContain('actualizado el <time datetime="2026-12-22">');
    const sinVersion = loadPosts({ 'a.md': file(without(without(review, 'version'), 'changes'), BODY) });
    expect(buildPostPage(profile, sinVersion, sinVersion[0]).html).toContain('revisión abierta · v1.0 ·');
  });

  it('la ficha del documento muestra autor, versión, fechas, estado, cómo citar y el historial', () => {
    expect(page.html).toContain('<section class="ficha" aria-labelledby="ficha-titulo" data-testid="ficha">');
    expect(page.html).toContain(
      `<dd>${profile.name}, ${profile.title} · <a href="${profile.contact.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`,
    );
    expect(page.html).toContain('<dd data-testid="ficha-version">1.1</dd>');
    expect(page.html).toContain('<dt>Estado</dt><dd>Revisión abierta: puede contener errores</dd>');
    expect(page.html).toContain(
      '<dd class="cita">Mendoza Tapia, M. (2026, 21 de diciembre). <em>Un análisis</em> (versión 1.1). Blog de investigación QA. https://monthorum.github.io/UserCard/blog/analisis/</dd>',
    );
    expect(page.html).toContain(
      '<li><strong>v1.1</strong> · <time datetime="2026-12-22">22 de diciembre de 2026</time>: Corrige &lt;una&gt; fecha.</li>',
    );
    const validated = documentSheet(profile, { ...base, review: 'validada' });
    expect(validated).toContain('<dd data-testid="ficha-version">1.0</dd>');
    expect(validated).toContain('Validado por especialistas');
    expect(validated).not.toContain('Historial de versiones');
    const [article] = jsonLd(page.head);
    expect(article.author).toMatchObject({
      name: profile.name,
      jobTitle: profile.title,
      sameAs: [profile.contact.linkedin, profile.contact.github],
    });
  });

  it('cada sección tiene su enlace para reportar un error, con el artículo y la sección ya llenos', () => {
    const url = new URL(reportUrl(post, 'Sección 2'));
    expect(`${url.origin}${url.pathname}`).toBe(`${REPO_URL}/issues/new`);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      template: 'correccion-blog.yml',
      title: 'Corrección: Un análisis',
      articulo: 'https://monthorum.github.io/UserCard/blog/analisis/',
      seccion: 'Sección 2',
    });
    // One per section, one for the FAQ, one in the notice and one at the end.
    expect(page.html.match(/data-testid="reportar"/g)).toHaveLength(INDEX_MIN_SECTIONS + 3);
    expect(page.html).toContain('Reportar un error en este artículo');
  });

  it('el nombre de la sección se toma del texto del título, sin marcas ni HTML', () => {
    const names = [];
    const html = renderMarkdown('## **Multas** y `art. 35` <script>x</script>\n\n## [Enlace](https://example.org/)', {
      afterH2: (id, text) => names.push([id, text]) && '',
    });
    expect(names).toEqual([
      ['multas-y-art-35-script-x-script', 'Multas y art. 35 <script>x</script>'],
      ['enlace', 'Enlace'],
    ]);
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    const section = new URL(reportUrl(post, names[0][1])).searchParams.get('seccion');
    expect(section).toBe('Multas y art. 35 <script>x</script>');
    expect(badges(page.html)).not.toContain('<script>x');
  });

  it('con 8 secciones o más tiene índice, que incluye las preguntas y las fuentes', () => {
    expect(page.html).toContain('<nav class="indice" aria-label="Índice" data-testid="indice">');
    expect(page.html).toContain('<li><a href="#seccion-1">Sección 1</a></li>');
    expect(page.html).toMatch(
      /<li><a href="#preguntas-frecuentes">Preguntas frecuentes<\/a><\/li><li><a href="#fuentes">Fuentes<\/a><\/li><\/ol>/,
    );
    const corto = loadPosts({ 'a.md': file(without(review, 'faq'), '## Una\n\nTexto.') });
    expect(buildPostPage(profile, corto, corto[0]).html).not.toContain('data-testid="indice"');
    const sinFaq = loadPosts({ 'a.md': file(without(review, 'faq'), sections) });
    const html = buildPostPage(profile, sinFaq, sinFaq[0]).html;
    expect(html).toMatch(/Sección 8<\/a><\/li><li><a href="#fuentes">Fuentes/);
    expect(html).not.toContain('preguntas-frecuentes');
  });

  it('las insignias tienen texto, las tablas se desplazan y los bloques Mermaid son figuras', () => {
    expect(badges('✅ ⚠️')).toBe(
      '<span class="insignia ok"><span aria-hidden="true">✅</span> Oficial</span> <span class="insignia warn"><span aria-hidden="true">⚠️</span> Parcial</span>',
    );
    expect(BADGES.map(([, cls]) => cls)).toEqual(['ok', 'sec', 'nv', 'fix', 'warn']);
    expect(page.html).toContain('<span class="insignia sec">');
    expect(page.html).toContain('<div class="tabla" tabindex="0"><table>\n<thead><tr><th>Dato</th><th>Estado</th></tr></thead>');
    expect(page.html).toContain('<td><strong>Multa</strong></td>');
    expect(page.html).toContain('<figure class="figura diagrama anim"><div class="lienzo"><svg viewBox="0 0 1 1"></svg>');
    expect(page.html).toContain('<pre><code class="language-js">');
    expect(page.html).toContain('<div id="detalle" class="detalle" role="tooltip" hidden></div>');
    expect(page.html).toContain('"f0:A":{"t":"Paso \\u003c/script> A"}');
    expect(page.html).toContain('<script src="../interactivo.js" defer></script>');
    expect(page.head).toContain('<link rel="stylesheet" href="../diagramas.css" />');
    // Without review, a post keeps plain tables and emoji.
    expect(renderMarkdown('| a |\n|---|\n| ✅ |')).not.toContain('class="tabla"');
    const normal = loadPosts({ 'a.md': file(base, 'Hecho ✅\n\n| a |\n|---|\n| b |') });
    const plain = buildPostPage(profile, normal, normal[0]);
    expect(plain.html).toContain('Hecho ✅');
    expect(plain.html).not.toMatch(/insignia|class="tabla"|reportar|aviso-revision|datos-detalles|class="faq"/);
    expect(plain.head).not.toMatch(/article:modified_time|diagramas\.css/);
    // FAQ without open review: visible, without report links.
    const conFaq = loadPosts({ 'a.md': file({ ...base, faq: review.faq }) });
    const faqPage = buildPostPage(profile, conFaq, conFaq[0]).html;
    expect(faqPage).toContain('<h2>Preguntas frecuentes</h2>\n<dl><dt>¿Qué cambia?</dt>');
    expect(faqPage).not.toContain('reportar');
  });

  it('preguntas frecuentes visibles y las mismas en FAQPage; JSON-LD con versión, normas y menciones', () => {
    expect(page.html).toContain('<section class="faq" id="preguntas-frecuentes"><h2>Preguntas frecuentes</h2>');
    expect(page.html).toContain('<dt>¿Qué cambia?</dt><dd>La ley &lt;nueva&gt;.</dd>');
    const [article, faq] = jsonLd(page.head);
    expect(article).toMatchObject({
      dateModified: '2026-12-22',
      version: '1.1',
      isAccessibleForFree: true,
      image: 'https://monthorum.github.io/UserCard/blog/analisis/og.png',
      mentions: [{ '@type': 'SoftwareApplication', name: 'Dynatrace', url: 'https://www.dynatrace.com/' }],
      about: [
        { '@type': 'Legislation', legislationIdentifier: 'Ley N.º 21.719', legislationDate: '2024-12-13', legislationJurisdiction: 'CL' },
      ],
    });
    expect(article.wordCount).toBeGreaterThan(20);
    expect(faq).toEqual({
      '@type': 'FAQPage',
      '@id': 'https://monthorum.github.io/UserCard/blog/analisis/#preguntas-frecuentes',
      mainEntity: [{ '@type': 'Question', name: '¿Qué cambia?', acceptedAnswer: { '@type': 'Answer', text: 'La ley <nueva>.' } }],
    });
    expect(page.head).toContain('<meta property="article:modified_time" content="2026-12-22" />');
    expect(page.head).toContain('<meta property="article:tag" content="normativa" />');
    expect(page.head).toContain('<meta property="og:image" content="https://monthorum.github.io/UserCard/blog/analisis/og.png" />');
  });

  it('postAssets agrupa los SVG por artículo en orden numérico, y falla si un artículo no tiene detalles', () => {
    const svgs = {
      '../content/investigacion/x/diagramas/flujo-10.svg': 'diez',
      '../content/investigacion/x/diagramas/flujo-2.svg': 'dos',
    };
    expect(postAssets(svgs, { '../content/investigacion/x/detalles.json': { flows: [] } })).toEqual({
      x: { diagrams: ['dos', 'diez'], details: { flows: [] } },
    });
    expect(() => postAssets(svgs, {})).toThrow('x: tiene diagramas pero no detalles.json');
    expect(postAssets()).toEqual({});
    expect(Object.keys(buildBlogPages(profile, posts))).toContain('blog/analisis/index.html');
  });

  it('browserScript deja una función clásica que se ejecuta sola', () => {
    expect(browserScript('// x\nexport function blogInteractive(doc, win) {}\n')).toBe(
      '// x\nfunction blogInteractive(doc, win) {}\n\nblogInteractive(document, window);\n',
    );
  });

  it('el sitemap usa la fecha de actualización y llms.txt deja fuera lo que está en revisión abierta', () => {
    expect(buildSitemap(profile, posts)).toContain('/blog/analisis/</loc><lastmod>2026-12-22</lastmod>');
    expect(buildSitemap(profile, posts)).toContain('/blog/otro/</loc><lastmod>2026-01-01</lastmod>');
    const llms = buildLlmsTxt(profile, posts);
    expect(llms).not.toContain('/blog/analisis/');
    expect(llms).toContain('/blog/otro/');
  });
});

describe('artículo de Dynatrace y la ley de IA (contenido real, spec 16)', () => {
  const posts = loadPosts(POST_FILES);
  const post = posts.find((p) => p.slug === 'dynatrace-ley-ia-chile');
  const page = buildPostPage(profile, posts, post, postAssets(DIAGRAM_FILES, DETAIL_FILES)[post.slug]);

  it('título y descripción del largo que muestran los buscadores', () => {
    expect(post.title.length).toBeLessThanOrEqual(60);
    expect(post.description.length).toBeGreaterThanOrEqual(120);
    expect(post.description.length).toBeLessThanOrEqual(160);
    expect(post.review).toBe('abierta');
  });

  it('cada pregunta del JSON-LD se ve en la página', () => {
    const faq = jsonLd(page.head).find((n) => n['@type'] === 'FAQPage');
    expect(faq.mainEntity).toHaveLength(post.faq.length);
    for (const q of faq.mainEntity) {
      expect(page.html).toContain(`<dt>${q.name}</dt>`);
      expect(page.html).toContain(q.acceptedAnswer.text.replace(/"/g, '&quot;'));
    }
  });

  it('todas las figuras se dibujan, sin estilos en línea, y la página no pasa de 400 KB', () => {
    expect(page.html.match(/<figure class="figura diagrama/g)).toHaveLength(7);
    expect(page.html.match(/<figure class="figura grafico/g)).toHaveLength(2);
    expect(page.html).toContain('<figure class="figura pastel anim">');
    expect(page.html).toContain('<figure class="figura linea anim">');
    expect(page.html).not.toMatch(/```|class="language-mermaid"|\sstyle=/);
    expect(Buffer.byteLength(page.html + page.head)).toBeLessThan(400 * 1024);
    expect(page.html.match(/data-testid="indice"/g)).toHaveLength(1);
  });

  it('cada mención de la vigencia de la Ley 21.719 coincide con src/lib/legal.js', async () => {
    const [y, m, d] = LEY_21719_VIGENCIA.split('-');
    const long = `${Number(d)} de ${new Date(`${LEY_21719_VIGENCIA}T12:00:00Z`).toLocaleDateString('es-CL', { month: 'long', timeZone: 'UTC' })} de ${y}`;
    const forms = [long, `${d}-${m}-${y}`, LEY_21719_VIGENCIA];
    const text = [
      await readFile(new URL('../../content/investigacion/dynatrace-ley-ia-chile.md', import.meta.url), 'utf8'),
      await readFile(new URL('../../content/investigacion/dynatrace-ley-ia-chile/detalles.json', import.meta.url), 'utf8'),
    ].join('\n');
    for (const form of forms) expect(text).toContain(form);
    const dates2027 = [...text.matchAll(/\d{1,2} de [a-z]+ de 2027|\d{2}-\d{2}-2027|2027-\d{2}-\d{2}/g)].map((x) => x[0]);
    expect(dates2027.length).toBeGreaterThan(3);
    expect(dates2027.filter((x) => !forms.includes(x))).toEqual([]);
  });

  it('enlaza artículos relacionados del blog', () => {
    expect(page.html).toContain('href="../estimacion-y-riesgos/"');
    const riesgos = posts.find((p) => p.slug === 'estimacion-y-riesgos');
    expect(buildPostPage(profile, posts, riesgos).html).toContain('href="../dynatrace-ley-ia-chile/"');
  });
});
