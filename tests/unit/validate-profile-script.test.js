import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import profile from '../../src/data/profile.json';
import { checkProfileFile, main } from '../../scripts/validate-profile.js';

let dir;
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'profile-'));
});
afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

const writeProfile = async (name, content) => {
  const file = join(dir, name);
  await writeFile(file, content, 'utf8');
  return file;
};

describe('scripts/validate-profile.js', () => {
  it('aprueba el profile.json real del proyecto', async () => {
    await expect(checkProfileFile()).resolves.toEqual({ ok: true, message: 'profile.json OK' });
  });

  it('rechaza un archivo que no es JSON', async () => {
    const file = await writeProfile('roto.json', '{ "name": "Manuel", ');
    const result = await checkProfileFile(file);
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/^profile\.json no es JSON válido/);
  });

  it('rechaza un archivo que no existe', async () => {
    const result = await checkProfileFile(join(dir, 'no-existe.json'));
    expect(result.ok).toBe(false);
  });

  it('lista cada error de datos', async () => {
    const bad = { ...profile, contact: { ...profile.contact, linkedin: 'javascript:alert(1)' } };
    const file = await writeProfile('xss.json', JSON.stringify(bad));
    const result = await checkProfileFile(file);
    expect(result).toEqual({
      ok: false,
      message: 'profile.json tiene 1 error(es):\n- contact.linkedin debe ser un enlace https:// válido',
    });
  });

  it('main devuelve 0 y avisa cuando todo está bien', async () => {
    const log = { warn: vi.fn(), error: vi.fn() };
    await expect(main(undefined, log)).resolves.toBe(0);
    expect(log.warn).toHaveBeenCalledWith('profile.json OK');
    expect(log.error).not.toHaveBeenCalled();
  });

  it('main devuelve 1 (detiene el build) cuando hay errores', async () => {
    const file = await writeProfile('vacio.json', '{}');
    const log = { warn: vi.fn(), error: vi.fn() };
    await expect(main(file, log)).resolves.toBe(1);
    expect(log.error.mock.calls[0][0]).toMatch(/^profile\.json tiene \d+ error\(es\)/);
  });
});

describe('scripts/validate-profile.js como comando (npm run validate:profile)', () => {
  it('fija el código de salida del proceso al ejecutarse directamente', async () => {
    const { fileURLToPath } = await import('node:url');
    const scriptPath = fileURLToPath(new URL('../../scripts/validate-profile.js', import.meta.url));
    const originalArgv = process.argv[1];
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    process.argv[1] = scriptPath;
    try {
      vi.resetModules();
      await import('../../scripts/validate-profile.js');
      expect(process.exitCode).toBe(0);
      expect(warn).toHaveBeenCalledWith('profile.json OK');
    } finally {
      process.argv[1] = originalArgv;
      process.exitCode = undefined;
      warn.mockRestore();
    }
  });
});
