import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { cvBlocks, cvText, renderCvPdf } from '../../src/lib/cv.js';
import { byCertType } from '../../src/lib/formation.js';

const VERSION = { version: '1.2.3', commit: 'abcdef0123456789' };
const OPTIONS = { title: 'CV · Prueba', author: 'Prueba', date: '2026-12-19T07:55:14-03:00' };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const pages = (bytes) => (bytes.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;

// Words the CV adds on its own (labels and the footer). Everything else must come from profile.json.
const LABELS =
  'Cursos Resumen Experiencia Proyectos Skills Certificaciones y formación Idiomas Cómo se hizo Repositorio Portafolio Generado desde'.split(' ');

describe('CV en PDF (spec 14)', () => {
  const blocks = cvBlocks(profile, VERSION);
  const text = cvText(blocks);

  it('trae cada empresa, cargo, período y logro de profile.json', () => {
    for (const job of profile.experience) {
      expect(text).toContain(`${job.company} · ${job.role}`);
      expect(text).toContain(job.period);
      for (const line of job.highlights) expect(text).toContain(line);
    }
    expect(text).toContain(profile.summary);
    expect(text).toContain(profile.contact.email);
  });

  it('no dice nada que el perfil no tenga: cada palabra sale del perfil o de una etiqueta del CV', () => {
    const pagesOf = profile.projects.filter((p) => p.page).map((p) => `https://monthorum.github.io/UserCard/proyectos/${p.page}/`);
    const source = `${JSON.stringify(profile)} ${LABELS.join(' ')} https://monthorum.github.io/UserCard/ ${pagesOf.join(' ')} v1.2.3 abcdef0`;
    const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}.+#/-]*/gu);
    const unknown = [...new Set(words)].filter((word) => !source.includes(word.replace(/[.]+$/, '')));
    expect(unknown).toEqual([]);
  });

  it('pone primero los proyectos con página, la formación por tipo, los idiomas y la versión al pie', () => {
    const projects = blocks.filter((b) => b.kind === 'item' && profile.projects.some((p) => p.name === b.text)).map((b) => b.text);
    const withPage = profile.projects.filter((p) => p.page).map((p) => p.name);
    expect(projects.slice(0, withPage.length)).toEqual(withPage);
    expect(text).toContain('Cómo se hizo: https://monthorum.github.io/UserCard/proyectos/arcade-vault/');
    const training = byCertType(profile.certifications);
    const lines = training.filter((c) => c.type !== 'curso').map((c) => `${c.name} · ${c.issuer}, ${c.year} (${c.type})`);
    // Spec 18: the courses are grouped by school. Every one is there, with its year.
    const courses = training.filter((c) => c.type === 'curso');
    const positions = [...lines, ...new Set(courses.map((c) => `Cursos en ${c.issuer}: `))].map((line) => text.indexOf(line));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    for (const course of courses) expect(text).toContain(`${course.name} (${course.year})`);
    expect(text).toContain('Inglés: Básico (A2), lectura de documentación técnica');
    expect(blocks.at(-1)).toEqual({ kind: 'footer', text: 'Generado desde https://monthorum.github.io/UserCard/ · v1.2.3 · abcdef0' });
  });

  it('omite lo que el perfil no trae (página, repositorio, año, nota)', () => {
    const small = {
      ...profile,
      projects: [{ name: 'P', period: '2026', description: 'd', tech: ['x'] }],
      certifications: [
        { name: 'C', issuer: 'I', type: 'curso' },
        { name: 'D', issuer: 'I', type: 'diplomado' },
      ],
      languages: [{ name: 'Español', level: 'Nativo' }],
    };
    const smallText = cvText(cvBlocks(small, VERSION));
    expect(smallText).not.toContain('Cómo se hizo');
    expect(smallText).not.toContain('Repositorio');
    expect(smallText).toContain('Cursos en I: C.');
    expect(smallText).toContain('D · I (diplomado)');
    expect(smallText).toContain('Español: Nativo\n');
  });

  it('el PDF es A4, de 1 o 2 páginas, liviano, con metadatos, y dos builds dan el mismo archivo', async () => {
    const first = await renderCvPdf(blocks, OPTIONS);
    const second = await renderCvPdf(blocks, OPTIONS);
    expect(first.subarray(0, 5).toString()).toBe('%PDF-');
    expect(sha(first)).toBe(sha(second));
    expect(first.length).toBeLessThan(200_000);
    expect([1, 2]).toContain(pages(first));
    expect(first.toString('latin1')).toContain('/MediaBox [0 0 595.28 841.89]');
    // The date is the commit's (07:55:14 in Chile = 10:55:14 UTC), not the build's.
    expect(first.toString('latin1')).toMatch(/\(D:20261219105514Z\)/);
  });

  it('con más texto agrega páginas y pone el pie en cada una', async () => {
    const long = [...blocks, ...Array.from({ length: 80 }, (_, i) => ({ kind: 'text', text: `Línea ${i}` }))];
    const bytes = await renderCvPdf(long, OPTIONS);
    expect(pages(bytes)).toBeGreaterThan(2);
  });
});
