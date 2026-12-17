import { describe, expect, it } from 'vitest';
import {
  CONSENT_DAYS,
  LAWS,
  LEY_21719_VIGENCIA,
  RESPONSE_BUSINESS_DAYS,
  RIGHTS,
  consentDays,
  consentRevision,
  daysToLey21719,
  isLey21719,
} from '../../src/lib/legal.js';

const at = (iso) => Date.parse(iso);

describe('legal (spec 07)', () => {
  it('la Ley 21.719 rige desde el 15-oct-2027 (Ley 21.855) y el plazo de respuesta es de 2 días hábiles (Ley 19.628 art. 16)', () => {
    expect(LEY_21719_VIGENCIA).toBe('2027-10-15');
    expect(RESPONSE_BUSINESS_DAYS).toBe(2);
    expect(isLey21719(at('2027-10-14T23:59:59-03:00'))).toBe(false);
    expect(isLey21719(at('2027-10-15T00:00:00-03:00'))).toBe(true);
  });

  it.each([
    ['2026-12-16T12:00:00-03:00', 30],
    ['2027-09-20T12:00:00-03:00', 24.5 - 1 / 1440],
    ['2027-10-01T12:00:00-03:00', 13.5 - 1 / 1440],
    ['2027-10-14T23:00:00-03:00', 1 / 24 - 1 / 1440],
    ['2027-10-14T23:59:30-03:00', 0],
    ['2027-10-15T00:00:00-03:00', 30],
    ['2028-01-01T00:00:00-03:00', 30],
  ])('el %s la elección dura %f días: vence justo al empezar la ley, y después de la ley vuelve a 30', (iso, days) => {
    expect(consentDays(at(iso))).toBeCloseTo(days, 9);
  });

  it('ningún consentimiento dado antes de la ley vence después de ella', () => {
    const vigencia = at(`${LEY_21719_VIGENCIA}T00:00:00-03:00`);
    for (let t = at('2027-08-01T00:00:00-03:00'); t < vigencia; t += 6 * 3600e3) {
      expect(consentDays(t)).toBeGreaterThan(0);
      // Even read a few ms later (as the library does), the choice expires before the law.
      expect(t + 50 + consentDays(t) * 864e5).toBeLessThanOrEqual(vigencia);
    }
  });

  it('la revisión del consentimiento sube el día de la ley, para volver a preguntar', () => {
    expect(consentRevision(at('2027-10-14T12:00:00-03:00'))).toBe(0);
    expect(consentRevision(at('2027-10-15T08:00:00-03:00'))).toBe(1);
  });

  it('cuenta los días que faltan para la ley', () => {
    expect(daysToLey21719(at('2027-07-17T00:00:00-03:00'))).toBe(90);
    expect(daysToLey21719(at('2027-10-08T00:00:00-03:00'))).toBe(7);
    expect(daysToLey21719(at('2027-10-16T00:00:00-03:00'))).toBe(-1);
  });

  it('las funciones usan la hora actual si no reciben una', () => {
    expect(typeof consentDays()).toBe('number');
    expect([0, 1]).toContain(consentRevision());
    expect(typeof isLey21719()).toBe('boolean');
    expect(typeof daysToLey21719()).toBe('number');
    expect(CONSENT_DAYS).toBe(30);
  });

  it('enlaza solo fuentes oficiales por HTTPS, sin ids repetidos', () => {
    expect(new Set(LAWS.map((law) => law.id)).size).toBe(LAWS.length);
    for (const law of LAWS)
      expect(law.url).toMatch(/^https:\/\/(www\.bcn\.cl|eur-lex\.europa\.eu|gdpr-info\.eu|oag\.ca\.gov|policies\.google\.com)\//);
    expect(LAWS.map((law) => law.id)).toEqual(expect.arrayContaining(['ley-19628', 'ley-21719', 'ley-21855', 'rgpd', 'ccpa']));
  });

  it('lista los derechos de las tres normas, con oposición y portabilidad solo desde la Ley 21.719 en Chile', () => {
    const byId = Object.fromEntries(RIGHTS.map((r) => [r.id, r]));
    expect(Object.keys(byId)).toEqual([
      'informacion',
      'acceso',
      'rectificacion',
      'supresion',
      'bloqueo',
      'oposicion',
      'portabilidad',
      'retiro',
      'reclamo',
    ]);
    expect(byId.oposicion).toMatchObject({ chile: false, nueva: true, rgpd: 'art. 21' });
    expect(byId.portabilidad).toMatchObject({ chile: false, nueva: true, rgpd: 'art. 20' });
    expect(byId.acceso).toMatchObject({ chile: true, nueva: true, rgpd: 'art. 15' });
  });
});
