// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import HiddenBug, { BugScore, Fireworks } from '../../src/components/HiddenBug.jsx';
import { createHiddenBug } from '../../src/lib/hiddenBug.js';

afterEach(cleanup);

const DT = 1 / 60;
const run = (bug, seconds, speed, twist) =>
  act(() => {
    for (let t = 0; t < seconds; t += DT) bug.update(DT, speed, twist);
  });

function fakeCanvas() {
  const ctx = { fillRect: vi.fn(), clearRect: vi.fn() };
  const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);
  return { ctx, restore: () => spy.mockRestore() };
}

function fakeWin({ reduced = false } = {}) {
  const frames = [];
  return {
    frames,
    matchMedia: vi.fn(() => ({ matches: reduced })),
    requestAnimationFrame: vi.fn((cb) => frames.push(cb)),
    cancelAnimationFrame: vi.fn(),
    /** Runs the queued frames, advancing time `ms` per frame. */
    play(count, ms = 100) {
      for (let i = 0, now = 0; i < count && frames.length; i++, now += ms) frames.shift()(now);
    },
  };
}

describe('HiddenBug (spec 09)', () => {
  it('no muestra nada mientras no hay zigzag', () => {
    const { container } = render(<HiddenBug bug={createHiddenBug()} />);
    expect(container.innerHTML).toBe('');
  });

  it('mientras gira muestra el contador en vivo y lo anuncia de a 100 puntos', () => {
    const bug = createHiddenBug();
    render(<HiddenBug bug={bug} />);
    // 1 half turn = 50 points, plus 5 rad/s × 0.1 s × 10 = 5: under 100.
    run(bug, 0.1, 5, 1.05 * Math.PI);
    expect(screen.getByTestId('bug-pill').querySelector('[aria-hidden]').textContent).toMatch(/^🐞 \+5\d$/);
    expect(screen.getByText('Encontraste algo raro en la cinta')).toBeTruthy();
    run(bug, 1, 30, 2 * Math.PI);
    expect(screen.getByText(/^Error oculto: \d+00 puntos$/)).toBeTruthy();
  });

  it('al terminar: fuegos, "¡Felicitaciones!", el puntaje y el evento error_oculto; "Otra vez" reinicia', () => {
    const { restore } = fakeCanvas();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    const seen = vi.fn();
    window.addEventListener('analitica', seen);
    const bug = createHiddenBug();
    render(<HiddenBug bug={bug} />);
    run(bug, 1, 30, 2 * Math.PI);
    run(bug, 1.3, 0, 0);
    expect(screen.getByTestId('bug-fireworks')).toBeTruthy();
    expect(screen.getByRole('dialog', { name: '¡Felicitaciones!' })).toBeTruthy();
    expect(screen.getByText('Encontraste el error oculto')).toBeTruthy();
    const points = bug.getSnapshot().points;
    expect(screen.getByTestId('bug-points').textContent).toContain(points.toLocaleString('es-CL'));
    expect(seen.mock.calls.map((c) => c[0].detail)).toEqual([{ name: 'error_oculto', params: { puntos: points } }]);
    window.removeEventListener('analitica', seen);
    fireEvent.click(screen.getByRole('button', { name: 'Otra vez' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    restore();
    vi.restoreAllMocks();
  });
});

describe('BugScore', () => {
  it('pone el foco en "Otra vez", lo mantiene dentro con Tab y Shift+Tab, y Escape cierra', () => {
    const onAgain = vi.fn();
    const onClose = vi.fn();
    render(<BugScore points={1234} best={2000} onAgain={onAgain} onClose={onClose} />);
    const again = screen.getByRole('button', { name: 'Otra vez' });
    const close = screen.getByRole('button', { name: 'Cerrar' });
    expect(document.activeElement).toBe(again);
    fireEvent.keyDown(again, { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, { key: 'Tab' });
    expect(document.activeElement).toBe(again);
    fireEvent.keyDown(again, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, { key: 'a' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(close, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Tu mejor puntaje en esta visita: 2.000')).toBeTruthy();
  });
});

describe('Fireworks', () => {
  it('anima los estallidos, limpia el lienzo al terminar y cancela el cuadro al desmontarse', () => {
    const { ctx, restore } = fakeCanvas();
    const win = fakeWin();
    const { unmount } = render(<Fireworks win={win} />);
    win.play(80, 50);
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(win.frames).toHaveLength(0);
    unmount();
    expect(win.cancelAnimationFrame).toHaveBeenCalled();
    restore();
  });

  it('el primer cuadro no avanza el tiempo y los cuadros lentos se limitan a 50 ms', () => {
    const { ctx, restore } = fakeCanvas();
    const win = fakeWin();
    render(<Fireworks win={win} />);
    win.play(2, 5000);
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(win.frames).toHaveLength(1);
    restore();
  });

  it('con movimiento reducido dibuja un solo cuadro quieto, sin animación', () => {
    const { ctx, restore } = fakeCanvas();
    const win = fakeWin({ reduced: true });
    render(<Fireworks win={win} />);
    expect(win.requestAnimationFrame).not.toHaveBeenCalled();
    expect(ctx.fillRect).toHaveBeenCalled();
    restore();
  });

  it('sin canvas 2D (o sin matchMedia) no falla', () => {
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const win = { requestAnimationFrame: vi.fn(), cancelAnimationFrame: vi.fn() };
    expect(() => render(<Fireworks win={win} />)).not.toThrow();
    spy.mockRestore();
    const { restore } = fakeCanvas();
    const noMedia = { requestAnimationFrame: vi.fn(), cancelAnimationFrame: vi.fn() };
    render(<Fireworks win={noMedia} />);
    expect(noMedia.requestAnimationFrame).toHaveBeenCalled();
    restore();
  });

  it('usa la ventana global si no recibe una', () => {
    const { restore } = fakeCanvas();
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 7);
    render(<Fireworks />);
    expect(raf).toHaveBeenCalled();
    raf.mockRestore();
    restore();
  });
});
