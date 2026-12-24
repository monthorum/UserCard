import { describe, expect, it } from 'vitest';
import { POST_FILES } from '../../src/entry-server.jsx';
import profile from '../../src/data/profile.json';
import { buildPostPage, loadPosts, parsePost, validatePost } from '../../src/lib/blog.js';
import { COMIC_ID, comicText, comicView, validateComic } from '../../src/lib/blogComic.js';
import { renderVisual, validateVisual, visualText } from '../../src/lib/blogVisual.js';

const posts = loadPosts(POST_FILES);
const post = posts.find((p) => p.slug === 'decidir-con-lo-que-hay');
const file = 'x.md';

describe('Vista Visual de una decisión (spec 22)', () => {
  it('muestra el aviso, las lecturas con su resultado en texto, la decisión y cómo se hizo', () => {
    const html = renderVisual(post.visual);
    expect(html).toContain('Escenario ficticio');
    expect(html).toContain('8 de 8 · azar 1,4 % · sirve');
    expect(html).toContain(
      '<li class="mal"><p><strong>Viento fuerte</strong><span>6 de 8 · azar 24 % · no sirve</span></p><i class="b6"></i></li>',
    );
    expect(html).toContain('Decisión: enviar solo con menos de 20 km/h de viento');
    expect(html).toContain('Cómo se hizo');
    expect(html).not.toContain('style=');
    expect(visualText(post.visual)).toContain('La persona decide');
  });

  const broken = (change) => {
    const visual = structuredClone(post.visual);
    change(visual);
    return validateVisual(visual, file).join('\n');
  };

  it.each([
    ['aviso', (v) => delete v.aviso],
    ['resumen', (v) => (v.resumen[0].cifra = undefined)],
    ['resumen', (v) => (v.resumen[0].texto = '')],
    ['lecturas', (v) => (v.lecturas[0].caso = '')],
    ['lecturas', (v) => (v.lecturas[0].aciertos = 'ocho')],
    ['lecturas', (v) => (v.lecturas[0].aciertos = -1)],
    ['lecturas', (v) => (v.lecturas[0].aciertos = 9)],
    ['lecturas', (v) => (v.lecturas[0].azar = 24)],
    ['lecturas', (v) => (v.lecturas[0].sirve = 'sí')],
    ['decision', (v) => delete v.decision],
    ['decision', (v) => (v.decision.titulo = '')],
    ['decision', (v) => (v.decision.texto = '')],
    ['metodo', (v) => (v.metodo[0].nombre = '')],
    ['metodo', (v) => (v.metodo[0].texto = '')],
  ])('un error en "%s" detiene el build', (key, change) => {
    expect(broken(change)).toContain(`"visual.${key}" debe tener`);
  });

  it('un tipo desconocido no pasa', () => {
    expect(validateVisual({ tipo: 'otro' }, file)).toEqual([`${file}: "visual.tipo" solo admite "decision"`]);
  });
});

describe('Vista Juego en el blog (spec 22)', () => {
  it('sin JavaScript se leen los 17 finales en una tabla', () => {
    const html = comicView();
    expect(html.match(/<tr><td>/g)).toHaveLength(17);
    expect(html).toContain(
      '<td>Batería adentro, Con la pesa, Sin viento, Con dos sensores</td><td>El hielo habló</td><td>8 de 8, azar 1,4 %</td>',
    );
    expect(html).toContain('<td>Bajar caminando</td><td>La grieta</td><td>Sin mensaje</td>');
    expect(html).not.toContain('style=');
  });

  it('el artículo trae los tres botones, su script y sus estilos; los demás siguen con dos', () => {
    const page = buildPostPage(profile, posts, post);
    expect(page.html.match(/data-vista-boton=/g)).toHaveLength(3);
    expect(page.html).toContain('Juego <small>17 finales</small>');
    expect(page.html).toContain('<script type="module" src="../comic.js"></script>');
    expect(page.head).toContain('<link rel="stylesheet" href="../comic.css" />');
    const other = posts.find((p) => p.slug === 'agentes-ia-en-qa');
    const plain = buildPostPage(profile, posts, other);
    expect(plain.html.match(/data-vista-boton=/g)).toHaveLength(2);
    expect(plain.html + plain.head).not.toContain('comic');
  });

  it('valida el campo "juego" y el guion', () => {
    expect(validateComic({}, file)).toEqual([]);
    expect(validateComic({ juego: 'ajedrez' }, file)).toEqual([`${file}: "juego" solo admite "${COMIC_ID}"`]);
    expect(validateComic({ juego: COMIC_ID }, file)).toEqual([`${file}: "juego" necesita también "visual"`]);
    expect(validateComic(post, file)).toEqual([]);
    const story = { endings: {}, decisions: [], closings: { land: { lines: [] }, stay: { lines: [] } }, prologue: [] };
    expect(validateComic(post, file, story)).toContain('cómic: falta el final X');
  });

  it('las palabras prohibidas del blog también se revisan en el cómic', () => {
    expect(comicText()).toContain('No se me ocurrió.');
    const raw = Object.entries(POST_FILES).find(([name]) => name.includes('decidir-con-lo-que-hay'))[1];
    expect(validatePost(parsePost(raw, file))).toEqual([]);
  });
});
