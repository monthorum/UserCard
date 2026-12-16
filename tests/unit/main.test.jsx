// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { act } from 'react';

vi.mock('../../src/App.jsx', () => ({ default: () => <p>app montada</p> }));
vi.mock('../../src/styles.css', () => ({}));

describe('main.jsx', () => {
  it('hidrata el HTML prerenderizado del build en vez de redibujarlo', async () => {
    document.body.innerHTML = '<div id="root"><p>app montada</p></div>';
    const before = document.querySelector('#root p');
    vi.resetModules();
    await act(async () => {
      await import('../../src/main.jsx');
    });
    expect(document.getElementById('root').textContent).toBe('app montada');
    expect(document.querySelector('#root p')).toBe(before); // same node: hydrated, not replaced
  });

  it('deja la pista del error oculto en la consola (spec 09)', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    document.body.innerHTML = '<div id="root"></div>';
    vi.resetModules();
    await act(async () => {
      await import('../../src/main.jsx');
    });
    expect(info).toHaveBeenCalledWith('🐞 Hay un error oculto en la cinta. ¿Lo encuentras?');
    info.mockRestore();
  });

  it('monta la aplicación en #root vacío (desarrollo)', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.resetModules();
    await act(async () => {
      await import('../../src/main.jsx');
    });
    expect(document.getElementById('root').textContent).toBe('app montada');
  });
});
