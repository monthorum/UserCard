// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { blogInteractive } from '../../src/lib/blogInteractive.js';

const DETAILS = {
  'f0:A': { t: 'Inicio', f: [['Responsable', 'Delegado']], n: 'Una nota.' },
  'f0:B': { t: 'Fin' },
  'f0:C': { t: 'Suelto' },
  'g0:0': { t: 'Mes 1', f: [['Bueno', 'USD 5 mil']] },
  't:0': { t: 'Pasado', fecha: '2026-12-11' },
  't:1': { t: 'Futuro', fecha: '2026-12-31' },
  't:2': { t: 'Hoy', fecha: '2026-12-21' },
};

const HTML = `
<div id="detalle" hidden></div>
<script type="application/json" id="datos-detalles">${JSON.stringify(DETAILS)}</script>
<figure class="figura diagrama anim" id="flujo"><svg>
  <g class="node" id="a" data-tip="f0:A" data-grupo="A" data-i="0" tabindex="0"><text id="a-texto">A</text></g>
  <g class="node" id="b" data-tip="f0:B" data-grupo="B" data-i="1"></g>
  <g class="edge flowchart-link" id="ab" data-grupo="A B"></g>
  <g class="etiqueta" id="a-etiqueta" data-grupo="A"></g>
  <g class="node" id="c" data-tip="f0:C"></g>
  <g class="node" id="sin" data-tip="no-existe"></g>
</svg></figure>
<figure class="figura grafico anim" id="grafico"><div class="leyenda"><button id="serie" data-serie="2" aria-pressed="true">Crítico</button></div>
  <svg><rect class="columna" id="col" data-tip="g0:0" data-grupo="m0"></rect></svg></figure>
<figure class="figura linea anim" id="linea"><ol class="linea-tiempo">
  <li id="t0" data-tip="t:0" data-fecha="2026-12-11" data-i="0">Pasado</li>
  <li id="t2" data-tip="t:2" data-fecha="2026-12-21" data-i="1">Hoy</li>
  <li id="t1" data-tip="t:1" data-fecha="2026-12-31" data-i="2">Futuro</li>
</ol></figure>
<ol class="linea-tiempo"><li data-fecha="2020-01-01" data-i="0">Antiguo</li></ol>
<p id="fuera">Texto</p>`;

/** A window with a fixed clock, a viewport of 400 × 300 and an IntersectionObserver we can drive. */
function fakeWin({ reduce = false, io = true, visual = true } = {}) {
  const listeners = {};
  const observers = [];
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : ['2026-12-21T12:00:00']));
    }
  }
  class IO {
    constructor(callback, options) {
      Object.assign(this, { callback, options, observed: [] });
      observers.push(this);
    }
    observe(t) {
      this.observed.push(t);
    }
    unobserve(t) {
      this.observed = this.observed.filter((x) => x !== t);
    }
  }
  return {
    listeners,
    observers,
    matchMedia: () => ({ matches: reduce }),
    Date: FixedDate,
    visualViewport: visual ? { width: 400, height: 300 } : undefined,
    innerWidth: 800,
    innerHeight: 600,
    addEventListener: (type, fn) => (listeners[type] = fn),
    setTimeout: (fn) => fn(),
    IntersectionObserver: io ? IO : undefined,
  };
}

const $ = (id) => document.getElementById(id);
const rect = (el, r) => (el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, ...r }));
function fire(target, type, props = {}) {
  const e = new Event(type, { bubbles: true });
  for (const [k, v] of Object.entries(props)) Object.defineProperty(e, k, { value: v });
  target.dispatchEvent(e);
}
const tip = () => $('detalle');

describe('script de las figuras del blog (spec 16)', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    document.body.innerHTML = HTML;
    rect(tip(), { width: 200, height: 100 });
  });

  it('sin los datos o sin el globo no hace nada', () => {
    $('datos-detalles').remove();
    expect(blogInteractive(document, fakeWin())).toBeNull();
    document.body.innerHTML = HTML;
    $('detalle').remove();
    expect(blogInteractive(document, fakeWin())).toBeNull();
    expect(document.documentElement.classList.contains('js')).toBe(false);
  });

  it('con el mouse muestra el detalle, resalta lo conectado y lo oculta al salir', () => {
    blogInteractive(document, fakeWin());
    expect(document.documentElement.classList.contains('js')).toBe(true);
    rect($('a'), { left: 100, width: 40, top: 20, bottom: 60 });
    fire($('a-texto'), 'pointerover', { pointerType: 'mouse' });
    expect(tip().hidden).toBe(false);
    expect(tip().querySelector('strong').textContent).toBe('Inicio');
    expect([...tip().querySelectorAll('dt, dd, p')].map((e) => e.textContent)).toEqual(['Responsable', 'Delegado', 'Una nota.']);
    expect($('flujo').classList.contains('enfocado')).toBe(true);
    expect($('ab').classList.contains('activo')).toBe(true);
    expect($('a-etiqueta').classList.contains('activo')).toBe(true);
    expect($('b').classList.contains('vecino')).toBe(true);
    expect($('a').classList.contains('vecino')).toBe(false);
    expect(tip().style.top).toBe('70px');
    expect(tip().style.left).toBe('20px');

    fire($('a'), 'pointerover', { pointerType: 'mouse' }); // same element: nothing changes
    fire($('fuera'), 'pointerover', { pointerType: 'mouse' }); // outside any figure: nothing
    fire($('a'), 'pointerover', { pointerType: 'pen' }); // not a mouse: ignored here
    fire($('a'), 'pointerout', { pointerType: 'mouse', relatedTarget: $('a-texto') }); // still inside
    expect(tip().hidden).toBe(false);
    fire($('b'), 'pointerout', { pointerType: 'mouse', relatedTarget: null }); // not the current one
    fire($('fuera'), 'pointerout', { pointerType: 'mouse', relatedTarget: null });
    fire($('a'), 'pointerout', { pointerType: 'touch', relatedTarget: null });
    expect(tip().hidden).toBe(false);
    fire($('a'), 'pointerout', { pointerType: 'mouse', relatedTarget: $('fuera') });
    expect(tip().hidden).toBe(true);
    expect($('flujo').querySelectorAll('.activo, .vecino')).toHaveLength(0);
    expect($('flujo').classList.contains('enfocado')).toBe(false);
  });

  it('si no cabe abajo lo pone arriba; un paso sin grupo, sin filas ni nota muestra solo el título; una clave desconocida no muestra nada', () => {
    const api = blogInteractive(document, fakeWin());
    rect($('b'), { left: 380, width: 20, top: 250, bottom: 280 });
    api.show($('b'));
    expect(tip().style.top).toBe('140px');
    expect(tip().style.left).toBe('190px');
    expect(tip().innerHTML).toBe('<strong>Fin</strong>');
    api.show($('c'));
    expect($('c').classList.contains('activo')).toBe(true);
    api.show($('sin'));
    expect(tip().textContent).toBe('Suelto');
  });

  it('en el gráfico sigue al puntero y se pone al lado que cabe', () => {
    const win = fakeWin();
    blogInteractive(document, win);
    rect($('col'), { left: 0, width: 400, top: 30, bottom: 300 });
    fire($('col'), 'pointerover', { pointerType: 'mouse', clientX: 300 });
    expect(tip().style.left).toBe('86px'); // 300 - 14 - 200: no room on the right
    expect(tip().style.top).toBe('36px');
    fire($('col'), 'pointermove', { pointerType: 'mouse', clientX: 20 });
    expect(tip().style.left).toBe('34px');
    fire($('col'), 'pointermove', { pointerType: 'touch', clientX: 300 });
    expect(tip().style.left).toBe('34px');
    win.listeners.scroll();
    expect(tip().style.left).toBe('10px'); // without a pointer: the middle of the column (200), no room right, clamped left
    win.listeners.resize();
    fire($('col'), 'keydown', { key: 'Enter' });
    expect(tip().hidden).toBe(false);
    fire(document, 'keydown', { key: 'Escape' });
    expect(tip().hidden).toBe(true);
    fire($('col'), 'pointermove', { pointerType: 'mouse', clientX: 20 }); // nothing shown: nothing to move
    win.listeners.scroll();
    win.listeners.resize();
    expect(tip().hidden).toBe(true);
  });

  it('sin visualViewport usa el tamaño de la ventana', () => {
    const api = blogInteractive(document, fakeWin({ visual: false }));
    rect($('b'), { left: 700, width: 20, top: 400, bottom: 430 });
    api.show($('b'));
    expect(tip().style.left).toBe('590px');
    expect(tip().style.top).toBe('440px');
  });

  it('con el dedo se abre al tocar y se cierra al tocar fuera; con el teclado, al enfocar y al salir', () => {
    const win = fakeWin();
    blogInteractive(document, win);
    fire($('t0'), 'pointerdown', { pointerType: 'mouse' });
    expect(tip().hidden).toBe(true);
    fire($('t0'), 'pointerdown', { pointerType: 'touch' });
    expect(tip().textContent).toBe('PasadoHace 10 días.');
    fire(document, 'pointerdown', { pointerType: 'touch' });
    expect(tip().hidden).toBe(true);

    fire($('t1'), 'focusin');
    expect(tip().textContent).toBe('FuturoFaltan 10 días.');
    fire($('t1'), 'focusin');
    fire($('t2'), 'focusout');
    expect(tip().hidden).toBe(false);
    $('t1').matches = () => true; // the mouse is still over it
    fire($('t1'), 'focusout');
    expect(tip().hidden).toBe(false);
    delete $('t1').matches;
    fire($('t1'), 'focusout');
    expect(tip().hidden).toBe(true);
    fire($('t1'), 'focusout');
    fire($('fuera'), 'focusin');
    fire($('t2'), 'focusin');
    expect(tip().textContent).toBe('HoyEs hoy.');
  });

  it('la leyenda oculta y vuelve a mostrar un escenario', () => {
    blogInteractive(document, fakeWin());
    $('serie').click();
    expect($('serie').getAttribute('aria-pressed')).toBe('false');
    expect($('grafico').classList.contains('sin-2')).toBe(true);
    $('serie').click();
    expect($('serie').getAttribute('aria-pressed')).toBe('true');
    expect($('grafico').classList.contains('sin-2')).toBe(false);
  });

  it('marca los hitos futuros, pone "Hoy" antes del primero y pasa data-i a la variable --i', () => {
    blogInteractive(document, fakeWin());
    expect(['t0', 't2', 't1'].map((id) => $(id).classList.contains('futuro'))).toEqual([false, false, true]);
    const hoy = document.querySelector('li.hoy');
    expect(hoy.nextElementSibling).toBe($('t1'));
    expect(hoy.textContent).toMatch(/^Hoy · 21 dic/);
    expect(hoy.style.getPropertyValue('--i')).toBe('2');
    expect($('b').style.getPropertyValue('--i')).toBe('1');
    expect(document.querySelectorAll('li.hoy')).toHaveLength(1); // the list with only past milestones gets none
  });

  it('anima cada figura una vez, al entrar en pantalla', () => {
    const win = fakeWin();
    blogInteractive(document, win);
    const [io] = win.observers;
    expect(io.options).toEqual({ threshold: 0.2 });
    expect(io.observed.map((f) => f.id)).toEqual(['flujo', 'grafico', 'linea']);
    io.callback([
      { isIntersecting: false, target: $('flujo') },
      { isIntersecting: true, target: $('grafico') },
    ]);
    expect($('flujo').classList.contains('visible')).toBe(false);
    expect([...$('grafico').classList]).toEqual(expect.arrayContaining(['visible', 'listo']));
    expect(io.observed.map((f) => f.id)).toEqual(['flujo', 'linea']);
  });

  it('con movimiento reducido, o sin IntersectionObserver, muestra todo de inmediato', () => {
    for (const options of [{ reduce: true }, { io: false }]) {
      document.body.innerHTML = HTML;
      rect(tip(), { width: 200, height: 100 });
      const win = fakeWin(options);
      expect(blogInteractive(document, win)).toEqual({ show: expect.any(Function), hide: expect.any(Function) });
      expect(win.observers).toHaveLength(0);
      for (const id of ['flujo', 'grafico', 'linea']) expect([...$(id).classList]).toEqual(expect.arrayContaining(['visible', 'listo']));
    }
  });
});
