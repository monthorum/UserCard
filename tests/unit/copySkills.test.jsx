// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import profile from '../../src/data/profile.json';
import CopySkills, { COPIED_MS } from '../../src/components/CopySkills.jsx';
import { Skills } from '../../src/components/ProfileSections.jsx';
import { buildSkillsText, COPY_SOURCE } from '../../src/lib/skillsText.js';
import { copyText } from '../../src/lib/clipboard.js';
import { track } from '../../src/lib/track.js';
import { SITE_URL, trackedUrl } from '../../src/lib/site.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const portfolio = `${SITE_URL}?utm_source=copiar_skills&utm_medium=referral&utm_campaign=portafolio`;

describe('trackedUrl', () => {
  it('agrega los UTM al portafolio canónico', () => {
    expect(trackedUrl(COPY_SOURCE)).toBe(portfolio);
    expect(trackedUrl('x', 'https://a.cl/?b=1')).toBe('https://a.cl/?b=1&utm_source=x&utm_medium=referral&utm_campaign=portafolio');
  });
});

describe('buildSkillsText', () => {
  it('copia todas las skills en orden, una línea por categoría, con LinkedIn y el portafolio rastreable', () => {
    const { text, count } = buildSkillsText(profile);
    const lines = text.split('\n');
    expect(lines[0]).toBe(`${profile.name} — ${profile.title}`);
    profile.skills.forEach((group, i) => expect(lines[i + 1]).toBe(`${group.category}: ${group.items.join(', ')}`));
    expect(lines.at(-2)).toBe(`LinkedIn: ${profile.contact.linkedin}`);
    expect(lines.at(-1)).toBe(`Portafolio: ${portfolio}`);
    expect(lines).toHaveLength(profile.skills.length + 3);
    expect(count).toBe(profile.skills.reduce((n, g) => n + g.items.length, 0));
    expect(text).not.toContain(profile.contact.email); // spec 04: no email in the copied text
  });

  it('con una categoría copia solo esa línea y el portafolio', () => {
    const group = profile.skills[1];
    const { text, count } = buildSkillsText(profile, group.category);
    expect(text.split('\n')).toEqual([
      `${profile.name} — ${profile.title}`,
      `${group.category}: ${group.items.join(', ')}`,
      `Portafolio: ${portfolio}`,
    ]);
    expect(count).toBe(group.items.length);
  });
});

describe('copyText', () => {
  it('copia con la API del portapapeles', async () => {
    const clipboard = { writeText: vi.fn(async () => {}) };
    await expect(copyText('hola', clipboard)).resolves.toBe(true);
    expect(clipboard.writeText).toHaveBeenCalledWith('hola');
  });

  it('devuelve false si el permiso se rechaza o no hay portapapeles (nunca lanza)', async () => {
    await expect(copyText('x', { writeText: vi.fn(async () => Promise.reject(new Error('denegado'))) })).resolves.toBe(false);
    await expect(copyText('x', {})).resolves.toBe(false);
    await expect(copyText('x', undefined)).resolves.toBe(false);
  });

  it('usa el portapapeles del navegador por defecto', async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await expect(copyText('y')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('y');
  });
});

describe('track', () => {
  it('anuncia el evento en la página (lo envía a GA solo el módulo del spec 03, con consentimiento)', () => {
    const seen = vi.fn();
    window.addEventListener('analitica', seen);
    track('copiar_skills', { alcance: 'todas', cantidad: 3 });
    track('sin_parametros');
    window.removeEventListener('analitica', seen);
    expect(seen.mock.calls[0][0].detail).toEqual({ name: 'copiar_skills', params: { alcance: 'todas', cantidad: 3 } });
    expect(seen.mock.calls[1][0].detail).toEqual({ name: 'sin_parametros', params: {} });
  });

  it('no falla sin un destino que reciba eventos', () => {
    expect(() => track('x', {}, {})).not.toThrow();
  });
});

describe('CopySkills', () => {
  const stubClipboard = (writeText) => vi.stubGlobal('navigator', { clipboard: { writeText } });

  it('copia, muestra "Copiado ✓" con aviso para lectores de pantalla y vuelve al texto a los 2 s', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => {});
    stubClipboard(writeText);
    const events = vi.fn();
    window.addEventListener('analitica', events);
    render(<CopySkills profile={profile} />);
    const button = screen.getByTestId('copy-skills');
    expect(button.textContent).toBe('Copiar skills');
    await act(async () => fireEvent.click(button));
    expect(writeText).toHaveBeenCalledWith(buildSkillsText(profile).text);
    expect(button.textContent).toBe('Copiado ✓');
    expect(screen.getByText('Skills copiadas al portapapeles')).toBeTruthy();
    expect(events.mock.calls[0][0].detail).toEqual({
      name: 'copiar_skills',
      params: { alcance: 'todas', cantidad: buildSkillsText(profile).count },
    });
    act(() => vi.advanceTimersByTime(COPIED_MS));
    expect(button.textContent).toBe('Copiar skills');
    window.removeEventListener('analitica', events);
  });

  it('si el portapapeles falla, muestra el texto ya seleccionado para copiarlo a mano', async () => {
    stubClipboard(vi.fn(async () => Promise.reject(new Error('denegado'))));
    render(<CopySkills profile={profile} />);
    await act(async () => fireEvent.click(screen.getByTestId('copy-skills')));
    const box = screen.getByTestId('copy-fallback');
    expect(box.value).toBe(buildSkillsText(profile).text);
    expect(box.readOnly).toBe(true);
    expect(document.activeElement).toBe(box);
    expect(screen.getByText(/Mantén presionado y copia/)).toBeTruthy();
    expect(screen.getByTestId('copy-skills').textContent).toBe('Copiar skills');
  });

  it('tras un respaldo, una copia que funciona lo quita', async () => {
    let fail = true;
    stubClipboard(vi.fn(async () => (fail ? Promise.reject(new Error('no')) : undefined)));
    render(<CopySkills profile={profile} />);
    await act(async () => fireEvent.click(screen.getByTestId('copy-skills')));
    expect(screen.queryByTestId('copy-fallback')).not.toBeNull();
    fail = false;
    await act(async () => fireEvent.click(screen.getByTestId('copy-skills')));
    expect(screen.queryByTestId('copy-fallback')).toBeNull();
  });

  it('desmontado antes de los 2 s, no deja temporizadores colgando', async () => {
    vi.useFakeTimers();
    stubClipboard(vi.fn(async () => {}));
    const { unmount } = render(<CopySkills profile={profile} />);
    await act(async () => fireEvent.click(screen.getByTestId('copy-skills')));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Skills con botones de copiar', () => {
  it('tiene el botón general y uno por categoría, con nombre accesible', async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<Skills profile={profile} />);
    expect(screen.getByRole('button', { name: 'Copiar skills' })).toBeTruthy();
    const groups = screen.getAllByTestId('skill-group');
    const first = profile.skills[0];
    const button = within(groups[0]).getByRole('button', { name: `Copiar skills de ${first.category}` });
    expect(screen.getAllByTestId('copy-category')).toHaveLength(profile.skills.length);
    await act(async () => fireEvent.click(button));
    expect(writeText).toHaveBeenCalledWith(buildSkillsText(profile, first.category).text);
  });
});
