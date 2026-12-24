// Spec 22: checks the script of the comic at build time, so an incomplete story never gets published.
import { KEYS } from './Path.js';

const WHO = ['N', 'E'];
const KINDS = ['', 'radio', 'grito', 'piensa'];
const PLANES = ['land', 'away', 'drop', 'none'];
const TEXTS = ['title', 'sound', 'mark', 'bread', 'proves', 'lesson'];
const isText = (value) => typeof value === 'string' && value.trim() !== '';

const badLines = (lines, where) =>
  lines.flatMap((line, i) =>
    line.panel || (WHO.includes(line.who) && isText(line.text) && KINDS.includes(line.kind ?? ''))
      ? []
      : [`${where}: la línea ${i + 1} no es válida`],
  );

/** Every problem of a script, in Spanish; empty when it is complete. */
export function checkStory({ endings, decisions, closings, prologue }, { scenes, extras, symbols }) {
  const errors = [];
  for (const key of KEYS) {
    const ending = endings[key];
    if (!ending) {
      errors.push(`cómic: falta el final ${key}`);
      continue;
    }
    for (const field of TEXTS) if (!isText(ending[field])) errors.push(`cómic: al final ${key} le falta "${field}"`);
    if (!PLANES.includes(ending.plane)) errors.push(`cómic: el final ${key} tiene un avión desconocido`);
    if (!symbols.includes(ending.mark)) errors.push(`cómic: el final ${key} usa un símbolo que no existe`);
    if (ending.lines.some((line) => line.panel) !== extras.includes(key))
      errors.push(`cómic: la viñeta extra del final ${key} no calza con su dibujo`);
    errors.push(...badLines(ending.lines, `cómic: final ${key}`));
  }
  if (decisions.length !== 5) errors.push('cómic: deben ser cinco decisiones');
  decisions.forEach((decision, i) => {
    if (decision.options.length !== 2) errors.push(`cómic: la decisión ${i + 1} debe tener dos opciones`);
    if (!isText(decision.why)) errors.push(`cómic: a la decisión ${i + 1} le falta "why"`);
    for (const option of decision.options) errors.push(...badLines(option.lines, `cómic: opción ${option.name}`));
  });
  for (const kind of ['land', 'stay']) errors.push(...badLines(closings[kind].lines, `cómic: cierre ${kind}`));
  for (const panel of prologue) {
    if (!scenes.includes(panel.scene)) errors.push(`cómic: el prólogo usa la viñeta "${panel.scene}", que no existe`);
  }
  return errors;
}
