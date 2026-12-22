import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { POST_FILES } from '../../src/entry-server.jsx';
import { buildPostPage, loadPosts, parsePost, validatePost } from '../../src/lib/blog.js';
import { WORDS_PER_MINUTE, readingMinutes, renderVisual, validateVisual, visualText } from '../../src/lib/blogVisual.js';

const VISUAL = {
  resumen: [
    { cifra: 4, texto: 'casos <reales>' },
    { cifra: '15', texto: 'técnicas' },
  ],
  reparto: { agente: ['Ejecuta'], persona: ['Decide'] },
  casos: [
    {
      kicker: 'Caso 1',
      proyecto: 'Arcade Vault',
      titulo: 'Móvil',
      cifra: '18 · 0',
      cifraTexto: 'tamaños',
      filas: [
        ['Síntoma', 'No bajaba'],
        ['Arreglo', 'Spec 21'],
      ],
      detalle: 'Playwright táctil.',
    },
    {
      kicker: 'Caso 2',
      proyecto: 'Arcade Vault',
      titulo: 'Intermitente',
      cifra: 3,
      cifraTexto: 'segundos',
      conocido: true,
      filas: [
        ['Síntoma', 'Fallaba'],
        ['Causa', 'Gracia'],
      ],
      detalle: 'Sin reintentos.',
    },
  ],
  tecnicas: ['E2E', 'k6', 'Trivy'],
  fallas: [{ titulo: 'Inventan fuentes', texto: '8 errores.' }],
  errores: [{ titulo: 'culebra 3d', texto: 'Sin aplicar.' }],
  empezar: ['Un agente por encargo', 'Que proponga'],
};
const FULL = {
  ...VISUAL,
  metodologia: [
    { nombre: 'Spec', texto: 'En borrador' },
    { nombre: 'Aprobación', texto: 'De la persona' },
    { nombre: 'PR', texto: 'A qa' },
  ],
  comandos: [{ nombre: '/perf', texto: 'Un subagente por juego' }],
};
const without = (key) => Object.fromEntries(Object.entries(FULL).filter(([k]) => k !== key));

describe('vista Visual (spec 17): validación', () => {
  it('acepta la vista completa y también sin los campos opcionales', () => {
    expect(validateVisual(FULL, 'x.md')).toEqual([]);
    expect(validateVisual(VISUAL, 'x.md')).toEqual([]);
  });

  it('rechaza lo que no es un objeto', () => {
    for (const bad of [null, 'texto', [], 3]) expect(validateVisual(bad, 'x.md')).toEqual(['x.md: "visual" debe ser un objeto']);
  });

  it.each([
    ['resumen', [{ cifra: 1, texto: 'uno' }]],
    ['resumen', [{ texto: 'a' }, { cifra: 2, texto: 'b' }]],
    ['resumen', [null, { cifra: 2, texto: 'b' }]],
    ['reparto', undefined],
    ['reparto', { agente: ['a'], persona: [] }],
    ['reparto', { agente: [''], persona: ['b'] }],
    ['casos', []],
    ['casos', [{ ...VISUAL.casos[0], titulo: ' ' }]],
    ['casos', [{ ...VISUAL.casos[0], cifra: undefined }]],
    ['casos', [{ ...VISUAL.casos[0], filas: [['solo uno']] }]],
    ['casos', [{ ...VISUAL.casos[0], filas: [['a', 'b'], ['c']] }]],
    ['casos', [{ ...VISUAL.casos[0], conocido: 'sí' }]],
    ['tecnicas', ['a', 'b']],
    ['tecnicas', 'E2E'],
    ['fallas', [{ titulo: 'a' }]],
    ['errores', []],
    ['empezar', ['uno']],
    ['metodologia', [{ nombre: 'a', texto: 'b' }]],
    ['metodologia', [{ nombre: 'a' }, { nombre: 'b', texto: 'c' }, { nombre: 'd', texto: 'e' }]],
    ['comandos', []],
    ['comandos', [{ texto: 'sin nombre' }]],
  ])('rechaza visual.%s = %j', (key, value) => {
    const errors = validateVisual({ ...FULL, [key]: value }, 'x.md');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(new RegExp(`^x\\.md: "visual\\.${key}" debe tener `));
  });

  it('cada campo obligatorio se exige', () => {
    for (const key of ['resumen', 'reparto', 'casos', 'tecnicas', 'fallas', 'errores', 'empezar'])
      expect(validateVisual(without(key), 'x.md').join('\n'), key).toContain(`"visual.${key}"`);
  });

  it('validatePost revisa la vista y sus palabras con el tono del blog', () => {
    const post = (visual) =>
      `---\nslug: x\ntitle: X\ndescription: D\ndate: 2026-12-22\ntags: [ia]\naiAssisted: true\nsources:\n  - title: F\n    url: https://example.org/\nvisual: ${JSON.stringify(visual)}\n---\nTexto.\n`;
    expect(validatePost(parsePost(post(FULL), 'x.md'))).toEqual([]);
    expect(validatePost(parsePost(post({ ...FULL, empezar: ['Es fácil', 'Otro'] }), 'x.md'))).toEqual([
      'x.md: usa la palabra "fácil" (tono del blog, spec 08)',
    ]);
    // An invalid view is reported once, without reading its words.
    expect(validatePost(parsePost(post({ ...FULL, tecnicas: 'fácil' }), 'x.md'))).toEqual([
      'x.md: "visual.tecnicas" debe tener de 3 a 20 etiquetas',
    ]);
  });
});

describe('vista Visual (spec 17): texto, tiempo y HTML', () => {
  it('visualText junta todos los textos, también los opcionales', () => {
    const text = visualText(FULL);
    for (const piece of [
      'casos <reales>',
      '18 · 0',
      'No bajaba',
      'Sin reintentos.',
      'Trivy',
      '8 errores.',
      'Sin aplicar.',
      'Que proponga',
      'De la persona',
      '/perf',
    ])
      expect(text).toContain(piece);
    expect(visualText(VISUAL)).not.toContain('/perf');
  });

  it('readingMinutes redondea hacia arriba y nunca da 0', () => {
    expect(WORDS_PER_MINUTE).toBe(200);
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes(Array(200).fill('palabra').join(' '))).toBe(1);
    expect(readingMinutes(Array(201).fill('palabra').join('\n'))).toBe(2);
  });

  it('renderVisual escapa el texto, marca los errores conocidos y usa <details> para el detalle', () => {
    const html = renderVisual(FULL);
    expect(html).toContain('<li><strong>4</strong><span>casos &lt;reales&gt;</span></li>');
    expect(html).toContain('<h2 id="v-casos">2 casos reales</h2>');
    expect(html).toContain('<article class="caso conocido">');
    expect(html.match(/<p class="insignia-conocido">Error conocido<\/p>/g)).toHaveLength(1);
    expect(html).toContain('<dl class="filas"><dt>Síntoma</dt><dd>No bajaba</dd><dt>Arreglo</dt><dd>Spec 21</dd></dl>');
    expect(html.match(/<details><summary>Ver cómo se midió<\/summary>/g)).toHaveLength(2);
    expect(html).toContain('<h2 id="v-tecnicas">3 técnicas usadas</h2>');
    expect(html).toContain('<h2 id="v-metodo">Metodología de trabajo</h2>');
    expect(html).toContain('<li><code>/perf</code><span>Un subagente por juego</span></li>');
    expect(html).toContain('<h2 id="v-errores">Errores conocidos</h2>');
    expect(html).not.toMatch(/\sstyle=/);
    const short = renderVisual(VISUAL);
    expect(short).not.toMatch(/v-metodo|v-comandos/);
  });
});

describe('página con dos vistas (spec 17)', () => {
  const file = (meta) =>
    `---\nslug: dos\ntitle: Dos vistas\ndescription: D\ndate: 2026-12-22\ntags: [ia]\naiAssisted: true\nsources:\n  - title: F\n    url: https://example.org/\n${meta}---\n${Array.from({ length: 8 }, (_, i) => `## Parte ${i + 1}\n\nTexto.`).join('\n\n')}\n`;
  const posts = loadPosts({ 'a.md': file(`visual: ${JSON.stringify(FULL)}\n`), 'b.md': file('').replace('slug: dos', 'slug: una') });
  const page = buildPostPage(
    profile,
    posts,
    posts.find((p) => p.slug === 'dos'),
  );
  const plain = buildPostPage(
    profile,
    posts,
    posts.find((p) => p.slug === 'una'),
  );

  it('lleva el selector oculto sin JavaScript, las dos vistas y el índice dentro de la analítica', () => {
    expect(page.html).toContain('<div class="selector-vistas" role="group" aria-label="Elige cómo leer: visual o analítica" hidden>');
    expect(page.html).toContain('<button type="button" data-vista-boton="visual" aria-pressed="true">Visual · 1 min</button>');
    expect(page.html).toContain('<button type="button" data-vista-boton="analitica" aria-pressed="false">Analítica · 1 min</button>');
    const analitica = page.html.indexOf('data-testid="vista-analitica"');
    expect(page.html.indexOf('data-testid="vista-visual"')).toBeLessThan(analitica);
    expect(page.html.indexOf('data-testid="indice"')).toBeGreaterThan(analitica);
    expect(page.html).toContain('<script src="../vistas.js" defer></script>');
    expect(page.head).toContain('<link rel="stylesheet" href="../diagramas.css" />');
  });

  it('un artículo sin vista Visual queda como antes, sin la hoja ni el script', () => {
    expect(plain.html).not.toMatch(/data-vistas|vistas\.js/);
    expect(plain.html).toContain('data-testid="indice"');
    expect(plain.head).not.toContain('diagramas.css');
  });
});

describe('artículo de agentes de IA en QA (contenido real, spec 17)', () => {
  const posts = loadPosts(POST_FILES);
  const post = posts.find((p) => p.slug === 'agentes-ia-en-qa');
  const page = buildPostPage(profile, posts, post);

  it('título, descripción y preguntas del largo que muestran los buscadores', () => {
    expect(post.title.length).toBeLessThanOrEqual(60);
    expect(post.description.length).toBeGreaterThanOrEqual(120);
    expect(post.description.length).toBeLessThanOrEqual(160);
    for (const f of post.faq) {
      const words = f.a.split(/\s+/).length;
      expect(words, f.q).toBeGreaterThanOrEqual(40);
      expect(words, f.q).toBeLessThanOrEqual(60);
    }
  });

  it('la vista Visual es más corta que la analítica y las dos dicen su tiempo', () => {
    const visual = readingMinutes(visualText(post.visual));
    const analitica = readingMinutes(post.body);
    expect(visual).toBeLessThan(analitica);
    expect(page.html).toContain(`Visual · ${visual} min`);
    expect(page.html).toContain(`Analítica · ${analitica} min`);
  });

  it('cuenta los errores conocidos en las dos vistas y enlaza los artículos relacionados', () => {
    expect(page.html).toContain('<h2 id="v-errores">Errores conocidos</h2>');
    expect(page.html).toContain('<h2 id="errores-conocidos">Errores conocidos</h2>');
    expect(page.html).toContain('<p class="insignia-conocido">Error conocido</p>');
    for (const href of ['../../proyectos/arcade-vault/', '../tecnicas-caja-negra/', '../dynatrace-ley-ia-chile/'])
      expect(page.html).toContain(`href="${href}"`);
    expect(page.html).not.toMatch(/MED-DIGITAL|KI Technologies|@gmail\.com/i);
  });
});
