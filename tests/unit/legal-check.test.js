import { describe, expect, it, vi } from 'vitest';
import { CHECKLIST, brokenLinks, main, reminderFor } from '../../scripts/legal-check.js';
import { LEGAL_LINKS as LAWS } from '../../src/lib/legal.js';

const at = (iso) => Date.parse(iso);
const log = () => ({ log: vi.fn(), error: vi.fn() });

describe('legal-check (plan de contingencia Ley 21.719)', () => {
  it.each([
    ['2027-07-17T09:00:00-03:00', 90],
    ['2027-09-15T09:00:00-03:00', 30],
    ['2027-10-08T09:00:00-03:00', 7],
  ])('el %s abre el recordatorio de %i días con el checklist', (iso, days) => {
    const reminder = reminderFor(at(iso));
    expect(reminder.title).toBe(`Ley 21.719: faltan ${days} días (rige el 2027-10-15)`);
    for (const item of CHECKLIST) expect(reminder.body).toContain(`- [ ] ${item}`);
  });

  it('otros días no hay recordatorio', () => {
    expect(reminderFor(at('2027-07-18T09:00:00-03:00'))).toBeNull();
    expect(reminderFor(at('2027-10-20T09:00:00-03:00'))).toBeNull();
    expect(reminderFor() === null || typeof reminderFor() === 'object').toBe(true);
  });

  it('informa los enlaces que no responden (HTTP ≥ 400 o error de red)', async () => {
    const fetcher = vi.fn(async (url) => {
      if (url === LAWS[0].url) return { status: 404 };
      if (url === LAWS[1].url) throw new Error('timeout');
      return { status: 200 };
    });
    const broken = await brokenLinks(fetcher);
    expect(broken.map((b) => [b.id, b.reason])).toEqual([
      [LAWS[0].id, 'HTTP 404'],
      [LAWS[1].id, 'timeout'],
    ]);
    expect(fetcher).toHaveBeenCalledTimes(LAWS.length);
  });

  it('main reminder: imprime el recordatorio solo cuando toca', async () => {
    const l = log();
    expect(await main('reminder', { now: at('2027-10-08T09:00:00-03:00'), log: l })).toBe(0);
    expect(JSON.parse(l.log.mock.calls[0][0]).title).toContain('7 días');
    const quiet = log();
    expect(await main('reminder', { now: at('2027-10-09T09:00:00-03:00'), log: quiet })).toBe(0);
    expect(quiet.log).not.toHaveBeenCalled();
  });

  it('main links: código 1 si hay enlaces rotos, 0 si todos responden', async () => {
    const l = log();
    expect(await main('links', { fetcher: async () => ({ status: 500 }), log: l })).toBe(1);
    expect(l.log).toHaveBeenCalledTimes(LAWS.length);
    expect(await main('links', { fetcher: async () => ({ status: 301 }), log: log() })).toBe(0);
  });

  it('main sin comando válido explica el uso', async () => {
    const l = log();
    expect(await main('otra', { log: l })).toBe(2);
    expect(l.error).toHaveBeenCalledWith('Uso: node scripts/legal-check.js reminder|links');
  });

  it('usa la hora y el fetch reales por defecto', async () => {
    const real = globalThis.fetch;
    globalThis.fetch = async () => ({ status: 200 });
    try {
      expect(await main('links', { log: log() })).toBe(0);
      expect(await main('reminder', { log: log() })).toBe(0);
      expect(await brokenLinks()).toEqual([]);
    } finally {
      globalThis.fetch = real;
    }
  });
});

describe('scripts/legal-check.js como comando', () => {
  it('lee el comando de la línea de comandos y fija el código de salida', async () => {
    const { fileURLToPath } = await import('node:url');
    const scriptPath = fileURLToPath(new URL('../../scripts/legal-check.js', import.meta.url));
    const [argv1, argv2] = [process.argv[1], process.argv[2]];
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    process.argv[1] = scriptPath;
    process.argv[2] = 'ayuda';
    try {
      vi.resetModules();
      await import('../../scripts/legal-check.js');
      expect(process.exitCode).toBe(2);
      expect(error).toHaveBeenCalledWith('Uso: node scripts/legal-check.js reminder|links');
    } finally {
      process.argv[1] = argv1;
      process.argv[2] = argv2;
      process.exitCode = undefined;
      error.mockRestore();
    }
  });
});
