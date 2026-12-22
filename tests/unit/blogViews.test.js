// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { blogViews } from '../../src/lib/blogViews.js';

const HTML = `<div class="vistas" data-vistas>
<div class="selector-vistas" role="group" hidden>
<button type="button" data-vista-boton="visual" aria-pressed="true">Visual</button>
<button type="button" data-vista-boton="analitica" aria-pressed="false">Analítica</button>
</div>
<section class="vista-visual">V</section><section class="vista-analitica">A</section>
</div>`;

describe('selector de vistas (spec 17)', () => {
  beforeEach(() => {
    document.body.innerHTML = HTML;
  });

  it('sin vistas en la página no hace nada', () => {
    document.body.innerHTML = '<p>Otro artículo</p>';
    expect(blogViews(document)).toBeNull();
  });

  it('muestra el selector, abre en Visual y cambia con cada botón', () => {
    const root = document.querySelector('[data-vistas]');
    const [visual, analitica] = document.querySelectorAll('button');
    const api = blogViews(document);
    expect(document.querySelector('.selector-vistas').hidden).toBe(false);
    expect(root.dataset.vista).toBe('visual');
    analitica.click();
    expect(root.dataset.vista).toBe('analitica');
    expect([visual.getAttribute('aria-pressed'), analitica.getAttribute('aria-pressed')]).toEqual(['false', 'true']);
    visual.click();
    expect(root.dataset.vista).toBe('visual');
    api.show('analitica');
    expect(analitica.getAttribute('aria-pressed')).toBe('true');
  });
});
