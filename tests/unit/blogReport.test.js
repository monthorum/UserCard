import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { POST_FILES } from '../../src/entry-server.jsx';
import { buildPostPage, loadPosts } from '../../src/lib/blog.js';
import { ICONS, icon } from '../../src/lib/blogIcons.js';
import { RESULTS } from '../../src/lib/blogReport.js';
import { renderVisual, validateVisual, visualText } from '../../src/lib/blogVisual.js';

const posts = loadPosts(POST_FILES);
const post = posts.find((p) => p.slug === 'probar-una-oferta-laboral');
const { visual } = post;
const page = buildPostPage(profile, posts, post);
const count = (html, text) => html.split(text).length - 1;

describe('vista de informe (spec 21): validación', () => {
  it('acepta el informe del artículo y rechaza un tipo desconocido', () => {
    expect(validateVisual(visual, 'x.md')).toEqual([]);
    expect(validateVisual({ ...visual, tipo: 'otro' }, 'x.md')).toEqual(['x.md: "visual.tipo" solo admite "informe"']);
  });

  const red = (change) => ({ ...visual.red, ...change });
  const nodo = visual.red.nodos[0];
  const conexion = visual.red.conexiones[0];
  it.each([
    ['aviso', ' '],
    ['oferta', undefined],
    ['oferta', { ...visual.oferta, empresa: '' }],
    ['oferta', { ...visual.oferta, lema: '' }],
    ['oferta', { ...visual.oferta, promesas: [{ texto: 'a', resultado: 'tal vez' }, ...visual.oferta.promesas] }],
    ['decision', null],
    ['decision', { titulo: 'a' }],
    ['requisitos', [visual.requisitos[0]]],
    ['requisitos', [{ ...visual.requisitos[0], icono: 'no-existe' }, visual.requisitos[1]]],
    ['pruebas', visual.pruebas.map((c) => ({ ...c, como: undefined }))],
    ['pruebas', visual.pruebas.map((c) => ({ ...c, resultado: 'toString' }))],
    ['red', undefined],
    ['red', red({ cierre: '' })],
    ['red', red({ nodos: [{ ...nodo, nombre: 'Un nombre muy largo' }, ...visual.red.nodos.slice(1)] })],
    ['red', red({ conexiones: [{ ...conexion, une: ['Marketing', 'No existe'] }, conexion] })],
    ['red', red({ conexiones: [{ ...conexion, une: ['Marketing'] }, conexion] })],
    ['hipotesis', [{ ...visual.hipotesis[0], descartada: 'sí' }]],
    ['bloques', [{ ...visual.bloques[0], tarjetas: [] }]],
    ['lista', undefined],
    ['lista', { ...visual.lista, puntos: ['uno'] }],
  ])('rechaza visual.%s mal escrito (%#)', (key, value) => {
    const errors = validateVisual({ ...visual, [key]: value }, 'x.md');
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(`x.md: "visual.${key}" debe tener`);
  });
});

describe('vista de informe (spec 21): HTML', () => {
  const html = renderVisual(visual);

  it('cada caso dice su resultado con texto, y el resumen los cuenta sin los vacíos', () => {
    expect(count(html, '<article class="prueba r-')).toBe(9);
    for (const [name, total] of Object.entries({ pasa: 3, falla: 2, 'no-concluye': 3, bloqueado: 1 })) {
      expect(count(html, `<article class="prueba r-${name}">`)).toBe(total);
      expect(html).toContain(`<li class="r-${name}"><strong>${total}</strong>`);
      expect(html).toContain(`</svg>${RESULTS[name][0]}</span>`);
    }
    const onlyPass = renderVisual({ ...visual, pruebas: visual.pruebas.filter((c) => c.resultado === 'pasa') });
    expect(onlyPass).not.toContain('<li class="r-bloqueado"><strong>');
  });

  it('la red dibuja una línea por antecedente unido y repite cada unión en la lista', () => {
    const lines = html.match(/<g class="red-lineas">(.*?)<\/g>/)[1];
    expect(count(lines, '<path')).toBe(visual.red.conexiones.flatMap((c) => c.une).length);
    expect(count(html, '<g class="pregunta">')).toBe(visual.red.conexiones.length);
    expect(html).toContain('<p class="une">Marketing + Registro</p>');
    expect(html).toContain('role="img" aria-label="Red que une 7 antecedentes con 4 preguntas.');
    expect(html).not.toMatch(/NaN|undefined/);
    // Every clue takes part in at least one question.
    const joined = new Set(visual.red.conexiones.flatMap((c) => c.une));
    expect(visual.red.nodos.filter((n) => !joined.has(n.nombre))).toEqual([]);
  });

  it('escapa el texto y no usa estilos en línea ni recursos externos', () => {
    const unsafe = renderVisual({ ...visual, aviso: '<img src=x>' });
    expect(unsafe).toContain('&lt;img src=x&gt;');
    expect(html).not.toMatch(/ style=|https?:\/\/|<img/);
  });

  it('solo tacha la hipótesis descartada', () => {
    expect(html.match(/<s>.*?<\/s>/g)).toEqual(['<s>Es una venta piramidal</s>']);
  });

  it('los íconos son decorativos y usan el color del texto', () => {
    for (const name of ICONS) {
      expect(icon(name)).toContain('aria-hidden="true"');
      expect(icon(name)).toContain('stroke="currentColor"');
      expect(icon(name)).not.toMatch(/undefined|#[0-9a-f]{3}/i);
    }
  });
});

describe('artículo: probar una oferta laboral (spec 21)', () => {
  it('título, descripción y respuestas del largo que muestran los buscadores', () => {
    expect(post.title.length).toBeLessThanOrEqual(60);
    expect(post.description.length).toBeGreaterThanOrEqual(120);
    expect(post.description.length).toBeLessThanOrEqual(160);
    for (const f of post.faq) {
      const words = f.a.split(/\s+/).length;
      expect(words, f.q).toBeGreaterThanOrEqual(40);
      expect(words, f.q).toBeLessThanOrEqual(60);
    }
  });

  it('avisa en las dos vistas que los datos están cambiados', () => {
    const notice = 'La empresa, el rubro, las fechas y todas las cifras fueron cambiados.';
    expect(visualText(visual)).toContain(notice);
    expect(post.body).toContain(notice);
  });

  it('los totales de la vista analítica son los de la vista visual', () => {
    const rows = [...post.body.matchAll(/^\| \d +\| (.+?) +\| (.+?) +\|$/gm)].map(([, titulo, resultado]) => [titulo, resultado]);
    expect(rows).toEqual(visual.pruebas.map((c) => [c.titulo, RESULTS[c.resultado][0]]));
  });

  it('carga la lista desde el sitio, y los demás artículos no', () => {
    expect(page.html).toContain('<script src="../lista.js" defer></script>');
    const other = buildPostPage(
      profile,
      posts,
      posts.find((p) => p.slug === 'agentes-ia-en-qa'),
    );
    expect(other.html).not.toContain('lista.js');
  });
});
