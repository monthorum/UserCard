// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, Path } from '../../src/comic/Path.js';
import { startComic } from '../../src/comic/start.js';
import { balloon, cellText, closing, compare, decision, endingPage, matrix, shell, trail } from '../../src/comic/markup.js';
import { ENDINGS } from '../../src/comic/story.js';

const HTML = '<button data-vista-boton="juego"></button><div data-comic><p>tabla</p></div>';
let observers;

class FakeObserver {
  constructor(callback, options) {
    Object.assign(this, { callback, options, targets: new Set() });
    observers.push(this);
  }
  observe(el) {
    this.targets.add(el);
  }
  unobserve(el) {
    this.targets.delete(el);
  }
}

const $ = (selector) => document.querySelector(selector);
const click = (selector) => $(selector).click();
const choose = (codes) =>
  [...codes].forEach((code) => {
    click(`[data-code="${code}"]`);
    vi.runAllTimers();
  });

function open({ reduced = false, hash = '' } = {}) {
  document.body.innerHTML = HTML;
  observers = [];
  window.IntersectionObserver = FakeObserver;
  window.matchMedia = () => ({ matches: reduced });
  window.location.hash = hash;
  Element.prototype.scrollIntoView = vi.fn();
  return startComic(document, window);
}

describe('El cómic en la página (spec 22)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    open();
  });

  it('no dibuja nada hasta que se abre su vista, y no hace nada en otros artículos', () => {
    expect($('[data-comic]').textContent).toBe('tabla');
    expect($('image')).toBeNull();
    click('[data-vista-boton="juego"]');
    expect($('.cover')).not.toBeNull();
    document.body.innerHTML = '<div data-comic></div>';
    expect(startComic(document, window)).toBeNull();
    document.body.innerHTML = '';
    expect(startComic(document, window)).toBeNull();
  });

  it('la entrada de blog/comic.js arranca el cómic de la página', async () => {
    await import('../../src/comic/main.js');
    click('[data-vista-boton="juego"]');
    expect($('.cover')).not.toBeNull();
  });

  it('con #juego en la dirección se abre directo', () => {
    open({ hash: '#juego' });
    expect($('.cover')).not.toBeNull();
    window.location.hash = '';
  });

  it.each(KEYS)('el camino %s llega a su final', (key) => {
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    choose(key === 'X' ? 'X' : `H${key}`);
    expect($('.fin h2').textContent).toBe(`Final ${KEYS.indexOf(key) + 1}: ${ENDINGS[key].title}`);
    expect($('.matriz').textContent).toContain('Has visto 1 de 17 finales');
    expect(document.activeElement).toBe($('.fin h2'));
    expect($('[data-question]')).toBeNull();
    expect(document.querySelectorAll('.camino li')).toHaveLength(key === 'X' ? 1 : 5);
  });

  it('hay una sola decisión en pantalla y se puede cambiar la anterior', () => {
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    expect($('[data-action="undo"]')).toBeNull();
    choose('HD');
    expect(document.querySelectorAll('[data-question]')).toHaveLength(1);
    expect($('[data-question="2"] .camino').textContent).toBe('Decisión 3 de 5Cambiar: batería adentro');
    click('[data-action="undo"]');
    expect($('[data-question="2"]')).toBeNull();
    expect(document.activeElement).toBe($('[data-question="1"] h2'));
  });

  it('la carta elegida sale antes de que entre la siguiente decisión, y un segundo toque no cuenta', () => {
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    click('[data-code="H"]');
    expect($('.sale .elegida').dataset.code).toBe('H');
    click('[data-code="X"]');
    expect($('[data-question="0"]')).not.toBeNull();
    vi.runAllTimers();
    expect($('[data-question="1"]')).not.toBeNull();
    expect($('.fin')).toBeNull();
  });

  it('las cartas se deslizan: el botón de abajo trae la carta y, si ya está al frente, la elige', () => {
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    const deck = $('.cartas');
    const labels = () => [...document.querySelectorAll('[data-action="show"]')].map((tab) => tab.textContent);
    deck.scrollTo = vi.fn();
    Object.defineProperty(deck.children[1], 'offsetLeft', { value: 300 });
    Object.defineProperties(deck, { scrollWidth: { value: 600 }, clientWidth: { value: 300 } });
    expect(labels()).toEqual(['Elegir: golpear el hielo', 'Ver: bajar caminando']);
    click('[data-order="1"]');
    vi.runAllTimers();
    expect(deck.scrollTo).toHaveBeenCalledWith({ left: 300, behavior: 'smooth' });
    expect($('[data-question="0"]')).not.toBeNull();
    deck.scrollLeft = 200;
    deck.dispatchEvent(new Event('scroll'));
    $('.cover').dispatchEvent(new Event('scroll'));
    expect(labels()).toEqual(['Ver: golpear el hielo', 'Elegir: bajar caminando']);
    expect($('[data-order="1"]').getAttribute('aria-current')).toBe('true');
    click('[data-order="1"]');
    vi.runAllTimers();
    expect($('.camino li').textContent).toBe('Bajar caminando');
  });

  it('compara con otro final, lo suma a la matriz y permite leerlo', () => {
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    choose('HDPFS');
    click('[data-action="pick"][data-index="4"]');
    expect(document.activeElement.dataset.index).toBe('4');
    click('[data-guess="más"]');
    expect($('.diferencia').textContent).toContain('No calza');
    expect($('.matriz').textContent).toContain('Has visto 2 de 17');
    click('[data-action="pick"][data-index="4"]');
    click('[data-guess="igual"]');
    expect($('.calza').textContent).toBe('Calza');
    click('[data-key="DPFN"]');
    expect($('.leida').textContent).toContain('Final 4: La ráfaga que se hizo golpe');
    click('[data-action="all"]');
    expect($('.matriz').textContent).toContain('Has visto 17 de 17');
    click('[data-action="again"]');
    expect($('.fin')).toBeNull();
    expect($('[data-question="0"]')).not.toBeNull();
  });

  it('se puede pausar, y un clic fuera de los botones no hace nada', () => {
    click('[data-vista-boton="juego"]');
    click('.pausa');
    expect([$('.pausa').textContent, $('.pausa').getAttribute('aria-pressed')]).toEqual(['Reanudar', 'true']);
    expect($('[data-comic]').classList.contains('quieta')).toBe(true);
    click('.pausa');
    expect($('.pausa').textContent).toBe('Pausar');
    click('.nota');
    expect($('.fin')).toBeNull();
  });

  it('las viñetas entran una vez, alternando el lado, y lo que no se ve se detiene', () => {
    click('[data-vista-boton="juego"]');
    const [screen, entrance] = observers;
    const [first, second, third] = [...entrance.targets];
    expect(first.classList.contains('espera')).toBe(true);
    entrance.callback([
      { target: first, isIntersecting: true },
      { target: second, isIntersecting: true },
      { target: third, isIntersecting: false },
    ]);
    vi.runAllTimers();
    expect(first.classList.contains('desde-izquierda')).toBe(true);
    expect(second.classList.contains('desde-derecha')).toBe(true);
    expect(third.classList.contains('espera')).toBe(true);
    const drawing = $('.cover svg');
    screen.callback([{ target: drawing, isIntersecting: false }]);
    expect(drawing.classList.contains('fuera')).toBe(true);

    // A panel already shown does not come in again when the page is redrawn, until the story starts over.
    const again = () => {
      click('[data-action="pick"][data-index="4"]');
      click('[data-guess="igual"]');
      return $('.diferencia .panel').classList.contains('espera');
    };
    click('[data-action="begin"]');
    choose('HDPCS');
    expect(again()).toBe(true);
    entrance.callback([{ target: $('.diferencia .panel'), isIntersecting: true }]);
    vi.runAllTimers();
    expect(again()).toBe(false);
    click('[data-action="again"]');
    choose('HDPCS');
    expect(again()).toBe(true);
  });

  it('con movimiento reducido las viñetas aparecen quietas', () => {
    open({ reduced: true });
    click('[data-vista-boton="juego"]');
    click('[data-action="begin"]');
    expect($('.espera')).toBeNull();
    expect(Element.prototype.scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'auto', block: 'start' });
    $('.cartas').scrollTo = vi.fn();
    click('[data-order="1"]');
    expect($('.cartas').scrollTo).toHaveBeenCalledWith({ left: 0, behavior: 'auto' });
    click('[data-order="0"]');
    expect($('[data-question="1"]')).not.toBeNull();
  });

  it('los retrasos de la animación los pone el script, no el HTML', () => {
    click('[data-vista-boton="juego"]');
    const light = $('.luz[data-r="0.5s"]');
    expect(light.style.animationDelay).toBe('0.5s');
  });
});

describe('El HTML del cómic', () => {
  const pages = () => [
    shell(),
    ...[0, 1, 2, 3, 4].map((i) => decision([...'HDPC'].slice(0, i))),
    trail([...'HDPCS'], false),
    ...KEYS.flatMap((key) => {
      const path = new Path(key);
      return [endingPage(path), closing(path), cellText(key), matrix(path, new Set(KEYS)), compare(path, 1, 'igual')];
    }),
  ];

  it('no lleva estilos ni eventos en línea, y todas sus imágenes existen', () => {
    const html = pages().join('');
    expect(html).not.toMatch(/\sstyle="|\son[a-z]+="/);
    const images = new Set([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]));
    expect(images.size).toBe(30);
    for (const image of images) expect(existsSync(`public/blog/decidir-con-lo-que-hay/${image}`), image).toBe(true);
  });

  it('el dibujo y los estilos usan solo grises', () => {
    const css = readFileSync('src/styles/blog-comic.css', 'utf8');
    const ink = ['ink', 'scenes', 'markup'].map((f) => readFileSync(`src/comic/${f}.js`, 'utf8')).join('');
    const colors = `${css}${ink}`.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi);
    const channels = (hex) => (hex.length === 4 ? [...hex.slice(1)] : hex.slice(1).match(/../g));
    expect(colors.filter((c) => new Set(channels(c.toLowerCase())).size > 1)).toEqual([]);
  });

  it('la comparación con el camino a pie dice que no hubo mensaje', () => {
    expect(compare(new Path('DPCS'), 0, 'menos')).toContain('<h3>El otro: La grieta</h3><p>Sin mensaje</p>');
  });

  it('cada globo dice quién habla y de qué lado sale', () => {
    expect(balloon({ who: 'N', text: '¡AUCH!' })).toContain('class="habla grito"');
    expect(balloon({ who: 'E', text: 'Hola' })).toContain(' der"');
    expect(balloon({ who: 'E', text: 'Hola' }, { flip: true })).not.toContain(' der"');
    expect(balloon({ who: 'N', text: 'Hola' }, { voice: 'radio' })).toContain('habla radio');
  });
});
