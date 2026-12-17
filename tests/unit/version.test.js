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
