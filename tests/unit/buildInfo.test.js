import { describe, expect, it, vi } from 'vitest';
import { buildInfo } from '../../scripts/build-info.js';
import pkg from '../../package.json';

describe('buildInfo (spec 06)', () => {
  it('toma la versión de package.json, el commit de GITHUB_SHA y la fecha del commit', () => {
    const run = vi.fn(() => '2026-12-16T09:06:00-03:00\n');
    expect(buildInfo({ env: { GITHUB_SHA: 'abc1234def' }, run })).toEqual({
      version: pkg.version,
      commit: 'abc1234def',
      fecha: '2026-12-16T09:06:00-03:00',
    });
    expect(run).toHaveBeenCalledWith('git', ['log', '-1', '--format=%cI', 'abc1234def'], expect.any(Object));
  });

  it('sin GITHUB_SHA usa git; sin git queda "local" con fecha fija (el build no depende de la hora)', () => {
    const run = vi.fn((cmd, args) => (args[0] === 'rev-parse' ? 'f00ba4\n' : ''));
    expect(buildInfo({ env: {}, run })).toMatchObject({ commit: 'f00ba4', fecha: '1970-01-01T00:00:00.000Z' });
    const broken = vi.fn(() => {
      throw new Error('no git');
    });
    expect(buildInfo({ env: {}, run: broken })).toMatchObject({ commit: 'local', fecha: '1970-01-01T00:00:00.000Z' });
  });

  it('por defecto lee el entorno y el git reales', () => {
    expect(buildInfo().version).toBe(pkg.version);
  });
});
