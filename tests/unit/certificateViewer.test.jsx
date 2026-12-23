// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import CertificateViewer from '../../src/components/certificados/CertificateViewer.jsx';

const three = vi.hoisted(() => ({ create: null }));
vi.mock('../../src/components/certificados/CertificateScene.js', () => ({
  CertificateScene: class {
    constructor(...args) {
      return three.create(...args);
    }
  },
}));

const certifications = [
  {
    name: 'Uno',
    type: 'certificación',
    issuer: 'A',
    date: '2021-11-15',
    code: 'X-1',
    url: 'https://a.cl/v',
    image: 'certificados/uno.webp',
    width: 10,
    height: 8,
  },
  { name: 'Dos', type: 'curso', issuer: 'B', date: '2024-12-09', duration: '19 h', image: 'certificados/dos.webp', width: 10, height: 8 },
  { name: 'Sin documento', type: 'curso', issuer: 'C' },
];
let observers;
/** The one that waits for the row to be on screen, and the one that downloads the 3D when it gets close. */
const sight = () => observers.find((o) => o.options.threshold);
const nearby = () => observers.find((o) => o.options.rootMargin);
let events;
const listen = (event) => events.push([event.detail.name, event.detail.params]);
const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
const name = () => screen.getByTestId('cert-name').textContent;

beforeEach(() => {
  events = [];
  observers = [];
  window.addEventListener('analitica', listen);
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback, options) {
        observers.push(Object.assign(this, { callback, options, observe: vi.fn(), disconnect: vi.fn() }));
      }
    },
  );
  // jsdom has no modal dialogs: the native behaviour is checked in the E2E tests.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  three.create = vi.fn(() => ({ show: vi.fn(), dispose: vi.fn() }));
});
afterEach(() => {
  cleanup();
  window.removeEventListener('analitica', listen);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Visor de certificados (spec 18)', () => {
  it('sin 3D muestra la imagen del documento y su reverso en texto', () => {
    render(<CertificateViewer certifications={certifications} canRender3D={false} />);
    expect(screen.getByRole('img').getAttribute('src')).toBe('certificados/uno.webp');
    expect(screen.queryByTestId('cert-canvas')).toBeNull();
    expect(screen.getByTestId('cert-count').textContent).toBe('1 de 2');
    press('Ver reverso');
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('cert-back').className).toBe('cert-back');
    expect(screen.getByTestId('cert-back').textContent).toContain('Código del certificado: X-1');
    press('Certificado siguiente');
    expect(screen.queryByTestId('cert-back')).toBeNull();
    press('Ver reverso');
    expect(screen.getByTestId('cert-back').textContent).toBe('DosB9 de diciembre de 2024 · 19 h');
    press('Ver frente');
    expect(screen.getByRole('img').getAttribute('alt')).toBe('Documento: Dos, B');
  });

  it('las flechas y los botones recorren la fila en círculo; otras teclas no hacen nada', () => {
    render(<CertificateViewer certifications={certifications} canRender3D={false} />);
    const viewer = screen.getByTestId('cert-viewer');
    fireEvent.keyDown(viewer, { key: 'ArrowLeft' });
    expect(name()).toBe('Dos');
    fireEvent.keyDown(viewer, { key: 'ArrowRight' });
    expect(name()).toBe('Uno');
    fireEvent.keyDown(viewer, { key: 'a' });
    expect(name()).toBe('Uno');
    // Issue #111: with Alt, Ctrl or Cmd the arrows belong to the browser (Alt+← goes back). `true`: not cancelled.
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey'])
      expect(fireEvent.keyDown(viewer, { key: 'ArrowLeft', [modifier]: true }), modifier).toBe(true);
    expect(name()).toBe('Uno');
    press('Certificado anterior');
    expect(name()).toBe('Dos');
  });

  it('la primera tarjeta se mide cuando de verdad se ve, una sola vez', () => {
    render(<CertificateViewer certifications={certifications} canRender3D={false} />);
    sight().callback([{ isIntersecting: false }]);
    expect(events).toEqual([]);
    sight().callback([{ isIntersecting: true }]);
    expect(sight().disconnect).toHaveBeenCalled();
    expect(events).toEqual([['ver_certificado', { certificado: 'uno', tipo: 'certificación' }]]);
    expect(nearby()).toBeUndefined();
  });

  it('avisa cada acción una vez, solo con categorías', () => {
    render(<CertificateViewer certifications={certifications} canRender3D={false} />);
    press('Ver reverso');
    press('Ver frente');
    fireEvent.click(screen.getByTestId('cert-verify'));
    press('Ver en grande');
    fireEvent.keyDown(screen.getByTestId('cert-viewer'), { key: 'ArrowRight' });
    expect(name(), 'las flechas no mueven la fila con el documento abierto').toBe('Uno');
    fireEvent.click(screen.getByText('Cerrar'));
    press('Certificado siguiente');
    expect(screen.queryByTestId('cert-verify')).toBeNull();
    expect(events).toEqual([
      ['dar_vuelta_certificado', { certificado: 'uno', lado: 'reverso' }],
      ['dar_vuelta_certificado', { certificado: 'uno', lado: 'frente' }],
      ['verificar_certificado', { certificado: 'uno' }],
      ['ampliar_certificado', { certificado: 'uno' }],
      ['ver_certificado', { certificado: 'dos', tipo: 'curso' }],
    ]);
  });

  it('descarga la escena 3D solo al acercarse, la mantiene al día y la cierra al salir', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { unmount } = render(<CertificateViewer certifications={certifications} canRender3D />);
    await act(() => nearby().callback([{ isIntersecting: false }]));
    expect(three.create).not.toHaveBeenCalled();
    await act(() => nearby().callback([{ isIntersecting: true }]));
    const [canvas, options] = three.create.mock.calls[0];
    const scene = three.create.mock.results[0].value;
    expect(canvas).toBe(screen.getByTestId('cert-canvas'));
    expect(options.reducedMotion).toBe(true);
    expect(screen.getByTestId('cert-stage').dataset.mode).toBe('3d');
    expect(screen.queryByRole('img')).toBeNull();
    expect(scene.show).toHaveBeenLastCalledWith(0, false);
    act(() => options.onTurn(true));
    expect(scene.show).toHaveBeenLastCalledWith(0, true);
    expect(screen.getByTestId('cert-back').className).toBe('sr-only');
    act(() => options.onSelect(1));
    expect(scene.show).toHaveBeenLastCalledWith(1, false);
    expect(name()).toBe('Dos');
    unmount();
    expect(scene.dispose).toHaveBeenCalled();
  });

  it('si la persona sale antes de que termine la descarga, no crea la escena', async () => {
    const { unmount } = render(<CertificateViewer certifications={certifications} canRender3D />);
    const loading = nearby().callback([{ isIntersecting: true }]);
    unmount();
    await loading;
    expect(three.create).not.toHaveBeenCalled();
  });

  it.each([
    [new Error('sin memoria'), 'sin memoria'],
    [null, undefined],
  ])('si la escena falla (%s), siguen las imágenes', async (error, message) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    three.create = () => {
      throw error;
    };
    render(<CertificateViewer certifications={certifications} canRender3D />);
    await act(() => nearby().callback([{ isIntersecting: true }]));
    expect(screen.getByRole('img')).toBeTruthy();
    expect(warn).toHaveBeenCalledWith('No se pudieron mostrar los certificados en 3D:', message);
  });
});
