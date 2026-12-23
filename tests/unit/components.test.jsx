// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { CERT_TYPES } from '../../src/lib/formation.js';
import profile from '../../src/data/profile.json';
import ExternalLink from '../../src/components/ExternalLink.jsx';
import ErrorBoundary from '../../src/components/ErrorBoundary.jsx';
import { Certifications, Experience, Hero, Projects, Skills } from '../../src/components/ProfileSections.jsx';

afterEach(cleanup);

describe('ExternalLink', () => {
  it('abre enlaces https en otra pestaña sin window.opener', () => {
    render(<ExternalLink href="https://github.com/p8751771-hue">GitHub</ExternalLink>);
    const link = screen.getByRole('link', { name: 'GitHub' });
    expect(link).toHaveProperty('href', 'https://github.com/p8751771-hue');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it.each(['javascript:alert(1)', 'http://inseguro.com', undefined])('no crea un enlace con "%s"', (href) => {
    render(
      <ExternalLink href={href} className="x">
        Peligroso
      </ExternalLink>,
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Peligroso').className).toBe('x');
  });
});

describe('ErrorBoundary', () => {
  it('muestra el contenido cuando no hay errores', () => {
    render(
      <ErrorBoundary fallback={<p>falló</p>}>
        <p>todo bien</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('todo bien')).toBeTruthy();
  });

  it('muestra el respaldo y avisa en consola si un hijo lanza un error', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('GPU perdida');
    };
    render(
      <ErrorBoundary fallback={<p>falló</p>}>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByText('falló')).toBeTruthy();
    expect(warn).toHaveBeenCalledWith('No se pudo mostrar la tarjeta 3D:', 'GPU perdida');
    warn.mockRestore();
    error.mockRestore();
  });

  it('tolera errores sin mensaje', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw null;
    };
    render(
      <ErrorBoundary fallback={<p>falló</p>}>
        <Broken />
      </ErrorBoundary>,
    );
    expect(warn).toHaveBeenCalledWith('No se pudo mostrar la tarjeta 3D:', undefined);
    warn.mockRestore();
    error.mockRestore();
  });
});

describe('Secciones del perfil', () => {
  it('Hero muestra nombre, cargo y contactos', () => {
    render(<Hero profile={profile} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(profile.name);
    expect(screen.getByText(profile.title)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Escríbeme' }).getAttribute('href')).toBe(`mailto:${profile.contact.email}`);
    expect(screen.getByRole('link', { name: 'LinkedIn' }).getAttribute('href')).toBe(profile.contact.linkedin);
  });

  it('Skills crea una tarjeta por categoría con todas sus skills', () => {
    render(<Skills profile={profile} />);
    const groups = screen.getAllByTestId('skill-group');
    expect(groups).toHaveLength(profile.skills.length);
    profile.skills.forEach((group, i) => {
      expect(within(groups[i]).getAllByRole('listitem')).toHaveLength(group.items.length);
    });
  });

  it('Projects: con página enlaza a su detalle y al repositorio; sin página, al repositorio o a nada (spec 12)', () => {
    const projects = [
      { name: 'Con página', period: '2026', description: 'd', tech: ['a'], url: 'https://github.com/x/y', page: 'con-pagina' },
      { name: 'Página sin repo', period: '2026', description: 'd', tech: ['a'], page: 'sin-repo' },
      { name: 'Solo repo', period: '2026', description: 'd', tech: ['a'], url: 'https://github.com/x/z' },
      { name: 'Sin nada', period: '2026', description: 'd', tech: ['a'] },
    ];
    render(<Projects projects={projects} />);
    expect(screen.getByRole('link', { name: 'Con página' }).getAttribute('href')).toBe('./proyectos/con-pagina/');
    expect(screen.getAllByRole('link', { name: 'Cómo se hizo →' }).map((a) => a.getAttribute('href'))).toEqual([
      './proyectos/con-pagina/',
      './proyectos/sin-repo/',
    ]);
    expect(screen.getAllByRole('link', { name: 'Repositorio ↗' })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Solo repo ↗' }).getAttribute('href')).toBe('https://github.com/x/z');
    expect(screen.getByRole('heading', { name: 'Sin nada' })).toBeTruthy();
    expect(screen.getAllByRole('link')).toHaveLength(6);
  });

  it('Experience lista cada trabajo con sus logros', () => {
    render(<Experience experience={profile.experience} />);
    const jobs = screen.getAllByTestId('job');
    expect(jobs).toHaveLength(profile.experience.length);
    expect(within(jobs[0]).getAllByRole('listitem')).toHaveLength(profile.experience[0].highlights.length);
  });

  it('Certifications enlaza las verificables y muestra año solo si existe', () => {
    const certs = [
      { name: 'Con enlace', issuer: 'Anthropic', year: '2026', url: 'https://academy.claude.com/verify/x' },
      { name: 'Sin año', issuer: 'Platzi' },
    ];
    render(<Certifications certifications={certs} />);
    expect(screen.getByRole('link', { name: 'Con enlace ↗' })).toBeTruthy();
    expect(screen.getByText(/Anthropic, 2026/)).toBeTruthy();
    expect(screen.getByText('· Platzi', { exact: false }).textContent).not.toContain(',');
  });

  it('spec 14: "Certificaciones y formación" pone el título y las certificaciones primero y etiqueta cada tipo', () => {
    render(<Certifications certifications={profile.certifications} />);
    expect(screen.getByRole('heading', { name: 'Certificaciones y formación' })).toBeTruthy();
    const types = screen.getAllByTestId('cert').map((item) => item.querySelector('.tag').textContent);
    expect(types).toEqual([...types].sort((a, b) => CERT_TYPES.indexOf(a) - CERT_TYPES.indexOf(b)));
    expect(types.slice(0, 4)).toEqual(['título', 'certificación', 'certificación', 'diplomado']);
    expect(types.filter((type) => type === 'curso')).toHaveLength(11);
  });

  it('spec 14: Idiomas muestra el nivel y la nota solo si existe', async () => {
    const { Languages } = await import('../../src/components/ProfileSections.jsx');
    render(<Languages languages={profile.languages} />);
    const items = screen.getAllByTestId('language').map((item) => item.textContent);
    expect(items).toEqual(['Español · Nativo', 'Inglés · Básico (A2): lectura de documentación técnica']);
  });
});

describe('Faq', () => {
  it('muestra las mismas preguntas y respuestas que el JSON-LD', async () => {
    const { Faq } = await import('../../src/components/ProfileSections.jsx');
    const { buildFaq } = await import('../../src/lib/seo.js');
    render(<Faq profile={profile} />);
    const items = screen.getAllByTestId('faq-item');
    expect(items.map((item) => [item.querySelector('dt').textContent, item.querySelector('dd').textContent])).toEqual(
      buildFaq(profile).map((q) => [q.question, q.answer]),
    );
    expect(screen.getByRole('heading', { name: 'Preguntas frecuentes' })).toBeTruthy();
  });
});

describe('Hero: medición de contacto', () => {
  it('cada botón de contacto anuncia el evento contacto con su destino (sin datos personales)', () => {
    const seen = vi.fn();
    window.addEventListener('analitica', seen);
    render(<Hero profile={profile} />);
    for (const name of ['Escríbeme', 'LinkedIn', 'GitHub', 'Blog', 'Descargar CV (PDF)'])
      fireEvent.click(screen.getByRole('link', { name }));
    window.removeEventListener('analitica', seen);
    expect(seen.mock.calls.map((c) => c[0].detail)).toEqual([
      { name: 'contacto', params: { destino: 'correo' } },
      { name: 'contacto', params: { destino: 'linkedin' } },
      { name: 'contacto', params: { destino: 'github' } },
      { name: 'contacto', params: { destino: 'blog' } },
      { name: 'contacto', params: { destino: 'cv' } },
    ]);
    // Spec 14: the CV is a file of the same site, downloaded.
    const cv = screen.getByTestId('cv-link');
    expect(cv.getAttribute('href')).toBe('./cv/manuel-mendoza-tapia-cv.pdf');
    expect(cv.hasAttribute('download')).toBe(true);
    // Spec 08: the blog is an internal, crawlable link (same tab), next to GitHub.
    const blog = screen.getByTestId('blog-link');
    expect(blog.getAttribute('href')).toBe('./blog/');
    expect(blog.getAttribute('target')).toBeNull();
  });
});
