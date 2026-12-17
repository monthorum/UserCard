// Spec 07 contingency plan for Ley 21.719, run by .github/workflows/ley-21719.yml:
//   node scripts/legal-check.js reminder → prints the reminder (90, 30 or 7 days before) or nothing
//   node scripts/legal-check.js links    → checks that every official law link answers
import { pathToFileURL } from 'node:url';
import { LEGAL_LINKS, LEY_21719_VIGENCIA, daysToLey21719 } from '../src/lib/legal.js';

export const REMINDER_DAYS = [90, 30, 7];

export const CHECKLIST = [
  'Confirmar en BCN y en el Diario Oficial que la fecha de vigencia no cambió (si cambió: PR fix-* a `src/lib/legal.js`).',
  'Revisar si la Agencia de Protección de Datos Personales publicó reglamentos o instrucciones nuevas.',
  'Actualizar `docs/gobernanza-datos.md` (registro de actividades) según la Ley 21.719.',
  'Probar el procedimiento de incidentes de `SECURITY.md` (aviso sin dilación indebida).',
  'Probar una solicitud de cada derecho de punta a punta, incluidas oposición y portabilidad.',
  'Revisar los textos del aviso y de la página de privacidad por si el reglamento exige algo más.',
];

/** The reminder issue for today, or null when today is not 90, 30 or 7 days before the law. */
export function reminderFor(now = Date.now()) {
  const days = daysToLey21719(now);
  if (!REMINDER_DAYS.includes(days)) return null;
  return {
    title: `Ley 21.719: faltan ${days} días (rige el ${LEY_21719_VIGENCIA})`,
    body: [
      `Recordatorio del plan de contingencia (spec 07). Faltan **${days} días**.`,
      '',
      ...CHECKLIST.map((item) => `- [ ] ${item}`),
    ].join('\n'),
  };
}

/** Checks every law link; returns the ones that do not answer with a 2xx/3xx status. */
export async function brokenLinks(fetcher = globalThis.fetch) {
  const broken = [];
  for (const law of LEGAL_LINKS) {
    try {
      const res = await fetcher(law.url, { method: 'GET', redirect: 'follow' });
      if (res.status >= 400) broken.push({ ...law, reason: `HTTP ${res.status}` });
    } catch (error) {
      broken.push({ ...law, reason: error.message });
    }
  }
  return broken;
}

export async function main(command, { now = Date.now(), fetcher = globalThis.fetch, log = console } = {}) {
  if (command === 'reminder') {
    const reminder = reminderFor(now);
    if (reminder) log.log(JSON.stringify(reminder));
    return 0;
  }
  if (command === 'links') {
    const broken = await brokenLinks(fetcher);
    for (const law of broken) log.log(`- ${law.name}: ${law.url} (${law.reason})`);
    return broken.length ? 1 : 0;
  }
  log.error('Uso: node scripts/legal-check.js reminder|links');
  return 2;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = await main(process.argv[2]);
