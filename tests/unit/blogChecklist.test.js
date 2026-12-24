// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { blogChecklist } from '../../src/lib/blogChecklist.js';

const HTML = `<section data-lista><ul>
<li><input type="checkbox" id="punto-0" /><label for="punto-0">Leí el contrato</label></li>
<li><input type="checkbox" id="punto-1" /><label for="punto-1">Sé quién paga</label></li></ul>
<div data-lista-estado hidden><strong data-lista-total></strong><span data-lista-consejo></span>
<button type="button" data-lista-copiar>Copiar la lista</button><button type="button" data-lista-borrar>Borrar marcas</button></div></section>`;
const $ = (selector) => document.querySelector(selector);

describe('lista de verificación (spec 21)', () => {
  const writeText = vi.fn();
  const win = { navigator: { clipboard: { writeText } } };

  beforeEach(() => {
    document.body.innerHTML = HTML;
    writeText.mockReset().mockResolvedValue(undefined);
  });

  it('sin lista en la página no hace nada', () => {
    document.body.innerHTML = '<p>Otro artículo</p>';
    expect(blogChecklist(document, win)).toBeNull();
  });

  it('muestra el estado, cuenta las marcas y las borra', () => {
    blogChecklist(document, win);
    expect($('[data-lista-estado]').hidden).toBe(false);
    expect($('[data-lista-total]').textContent).toBe('0 de 2.');
    expect($('[data-lista-consejo]').textContent).toContain('preguntar por escrito');
    $('#punto-0').click();
    expect($('[data-lista-total]').textContent).toBe('1 de 2.');
    $('#punto-1').click();
    expect($('[data-lista-consejo]').textContent).toContain('decidir con evidencia');
    $('[data-lista-borrar]').click();
    expect($('[data-lista-total]').textContent).toBe('0 de 2.');
    expect($('#punto-0').checked).toBe(false);
  });

  it('copia la lista con sus marcas y avisa si el navegador no lo permite', async () => {
    blogChecklist(document, win);
    $('#punto-1').click();
    $('[data-lista-copiar]').click();
    await vi.waitFor(() => expect($('[data-lista-copiar]').textContent).toBe('Copiada'));
    expect(writeText).toHaveBeenCalledWith('[ ] Leí el contrato\n[x] Sé quién paga');
    writeText.mockRejectedValue(new Error('denegado'));
    $('[data-lista-copiar]').click();
    await vi.waitFor(() => expect($('[data-lista-copiar]').textContent).toBe('No se pudo copiar'));
  });
});
