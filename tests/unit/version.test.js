import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import { BUILD_DATE, COMMIT, VERSION, releaseUrl, shortCommit, versionLabel } from '../../src/lib/version.js';

describe('versión en la página (spec 06)', () => {
  it('Vite inyecta la versión de package.json, el commit y la fecha', () => {
    expect(VERSION).toBe(pkg.version);
    expect(typeof COMMIT).toBe('string');
    expect(typeof BUILD_DATE).toBe('string');
  });

  it('el pie dice "vX.Y.Z · commit corto" y enlaza al Release de esa versión', () => {
    expect(shortCommit('ae0425f7e4d691faf50e34fb44dbf735ff5d6a54')).toBe('ae0425f');
    expect(shortCommit('local')).toBe('local');
    expect(versionLabel('1.2.3', 'ae0425f7e4d691faf50e34fb44dbf735ff5d6a54')).toBe('v1.2.3 · ae0425f');
    expect(versionLabel()).toBe(`v${VERSION} · ${shortCommit(COMMIT)}`);
    expect(releaseUrl('1.2.3')).toBe('https://github.com/monthorum/UserCard/releases/tag/v1.2.3');
  });
});

describe('pie de versión en todas las páginas (spec 11)', () => {
  const commit = 'ae0425f7e4d691faf50e34fb44dbf735ff5d6a54';

  it('versionFooter: versión → /versiones/ relativa a la carpeta, commit → GitHub, fecha del commit en Santiago', async () => {
    const { buildDay, commitUrl, versionFooter } = await import('../../src/lib/version.js');
    expect(commitUrl(commit)).toBe(`https://github.com/monthorum/UserCard/commit/${commit}`);
    expect(buildDay('2026-12-18T00:30:00-03:00')).toBe('18 de diciembre de 2026');
    expect(buildDay('2026-12-18T02:00:00Z')).toBe('17 de diciembre de 2026');
    const html = versionFooter('blog/ariane-5/', { version: '1.2.3', commit, date: '2026-12-18T10:00:00-03:00' });
    expect(html).toBe(
      `<span class="version-footer" data-testid="version-footer" data-version="1.2.3" data-commit="${commit}"><a href="../../versiones/" data-testid="version-link">v1.2.3</a> · <a href="https://github.com/monthorum/UserCard/commit/${commit}" target="_blank" rel="noopener noreferrer">ae0425f</a> · <time datetime="2026-12-18T10:00:00-03:00">18 de diciembre de 2026</time></span>`,
    );
    expect(versionFooter('versiones/')).toContain(`<a href="./" data-testid="version-link">v${VERSION}</a>`);
    expect(versionFooter('')).toContain(`data-version="${VERSION}" data-commit="${COMMIT}"`);
    expect(buildDay()).toBe(buildDay(BUILD_DATE));
  });
});
