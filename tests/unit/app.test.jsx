// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import profile from '../../src/data/profile.json';
import { BUILD_DATE, COMMIT, VERSION, buildDay, shortCommit } from '../../src/lib/version.js';

const sceneMode = vi.hoisted(() => ({ value: 'ok' }));
const webgl = vi.hoisted(() => ({ value: true }));

vi.mock('../../src/lib/webgl.js', () => ({ hasWebGL: () => webgl.value }));
const cookies = vi.hoisted(() => ({ show: vi.fn() }));
vi.mock('../../src/lib/consent.js', () => ({ showCookiePreferences: cookies.show, PRIVACY_URL: './privacidad/' }));
vi.mock('../../src/components/badge/BadgeScene.jsx', () => ({
  default: function BadgeSceneMock({ strapVariant, flipped, strapStats }) {
    if (sceneMode.value === 'error') throw new Error('WebGL context lost');
    return (
      <canvas
        data-testid="badge-canvas"
        data-variant={strapVariant}
        data-flipped={String(flipped)}
        data-stats={String(Boolean(strapStats))}
      />
    );
  },
}));

const { default: App } = await import('../../src/App.jsx');
const { resetBrowserSnapshot } = await import('../../src/lib/browserSnapshot.js');

beforeEach(() => {
  sceneMode.value = 'ok';
  webgl.value = true;
  resetBrowserSnapshot();
  // jsdom has no layout: the certificates (spec 18) never come into view here. They have their own tests.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(cleanup);

describe('App', () => {
  // Must run first: once lazy() resolves the scene module, React no longer shows the Suspense fallback.
  it('muestra "Cargando" mientras llega el 3D', () => {
    render(<App />);
    expect(screen.getByTestId('badge-fallback').textContent).toBe('Cargando tarjeta 3D…');
  });

  it('muestra el perfil y carga la tarjeta 3D cuando hay WebGL', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(profile.name);
    expect(await screen.findByTestId('badge-canvas')).toBeTruthy();
    // One date in the footer: the version's (the profile date stays in JSON-LD and the sitemap).
    expect(screen.queryByText(/Actualizado el/)).toBeNull();
    expect(document.querySelectorAll('footer time')).toHaveLength(1);
  });

  it.each([
    ['?cinta=a', 'a'],
    ['?cinta=b', 'b'],
    ['?cinta=c', 'c'],
    ['?cinta=xyz', 'a'],
    ['', 'a'],
  ])('con "%s" usa la cinta %s', async (search, expected) => {
    window.history.replaceState(null, '', `/${search}`);
    render(<App />);
    expect((await screen.findByTestId('badge-canvas')).dataset.variant).toBe(expected);
    window.history.replaceState(null, '', '/');
  });

  it('con "?debug=cinta" publica las mediciones de la cinta en window.__strapStats', async () => {
    window.history.replaceState(null, '', '/?debug=cinta');
    render(<App />);
    expect((await screen.findByTestId('badge-canvas')).dataset.stats).toBe('true');
    expect(window.__strapStats).toEqual({});
    window.history.replaceState(null, '', '/');
    delete window.__strapStats;
  });

  it('sin "?debug=cinta" no mide la cinta', async () => {
    render(<App />);
    expect((await screen.findByTestId('badge-canvas')).dataset.stats).toBe('false');
    expect(window.__strapStats).toBeUndefined();
  });

  it('el botón da vuelta la tarjeta para mostrar el QR y la vuelve al frente', async () => {
    render(<App />);
    const canvas = await screen.findByTestId('badge-canvas');
    const button = screen.getByTestId('flip-button');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(canvas.dataset.flipped).toBe('false');

    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toBe('Ver frente');
    expect(screen.getByTestId('badge-canvas').dataset.flipped).toBe('true');
    expect(screen.getByText('Escanea el QR para abrir mi LinkedIn')).toBeTruthy();

    fireEvent.click(button);
    expect(button.textContent).toBe('Dar vuelta y ver QR');
    expect(screen.getByTestId('badge-canvas').dataset.flipped).toBe('false');
  });

  it('sin WebGL no intenta cargar el 3D y explica por qué', () => {
    webgl.value = false;
    render(<App />);
    expect(screen.getByTestId('badge-fallback').textContent).toMatch(/no tiene WebGL/);
    expect(screen.queryByTestId('badge-canvas')).toBeNull();
    expect(screen.queryByTestId('flip-button')).toBeNull();
    expect(screen.getAllByTestId('skill-group')).toHaveLength(profile.skills.length);
  });

  it('si el 3D falla, muestra un aviso y el perfil sigue visible', async () => {
    sceneMode.value = 'error';
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    expect(await screen.findByText('La tarjeta 3D no está disponible en este dispositivo.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
    warn.mockRestore();
    error.mockRestore();
  });

  it('el pie enlaza la página de privacidad y términos (spec 07)', () => {
    render(<App />);
    const link = screen.getByTestId('privacy-link');
    expect(link.getAttribute('href')).toBe('./privacidad/');
    expect(link.textContent).toBe('Privacidad y términos');
  });

  it('el pie muestra versión · commit · fecha; la versión enlaza a /versiones/ (spec 06 y 11)', () => {
    render(<App />);
    const footer = screen.getByTestId('version-footer');
    expect(footer.dataset.version).toBe(VERSION);
    expect(footer.dataset.commit).toBe(COMMIT);
    expect(footer.textContent).toBe(`v${VERSION} · ${shortCommit(COMMIT)} · ${buildDay()}`);
    const link = screen.getByTestId('version-link');
    expect(link.textContent).toBe(`v${VERSION}`);
    expect(link.getAttribute('href')).toBe('./versiones/');
    const commit = footer.querySelectorAll('a')[1];
    expect(commit.getAttribute('href')).toBe(`https://github.com/monthorum/UserCard/commit/${COMMIT}`);
    expect(commit.getAttribute('rel')).toBe('noopener noreferrer');
    expect(footer.querySelector('time').getAttribute('datetime')).toBe(BUILD_DATE);
  });

  it('el pie abre las preferencias de cookies', async () => {
    render(<App />);
    fireEvent.click(await screen.findByTestId('cookie-preferences'));
    expect(cookies.show).toHaveBeenCalled();
  });

  it('dar vuelta la tarjeta anuncia el evento dar_vuelta_tarjeta con el lado que se muestra', async () => {
    const seen = vi.fn();
    window.addEventListener('analitica', seen);
    render(<App />);
    const button = await screen.findByTestId('flip-button');
    fireEvent.click(button);
    fireEvent.click(button);
    window.removeEventListener('analitica', seen);
    expect(seen.mock.calls.map((c) => c[0].detail)).toEqual([
      { name: 'dar_vuelta_tarjeta', params: { lado: 'qr' } },
      { name: 'dar_vuelta_tarjeta', params: { lado: 'frente' } },
    ]);
  });
});
