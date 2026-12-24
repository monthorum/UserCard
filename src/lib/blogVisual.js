// Spec 17: the "Visual" view of a post, built from the `visual` field of its frontmatter. The same post
// keeps its Markdown body as the "Analytical" view; both go in the HTML and a small script switches them.
// This module validates the field, counts reading time and renders the view; it runs only at build time.
import { escapeHtml } from './privacy.js';
import { decisionText, renderDecision, validateDecision } from './blogDecision.js';
import { isText, objectList, textList } from './blogRules.js';

/** Reading speed for the time shown on each view's button (spec 17). */
export const WORDS_PER_MINUTE = 200;

/** Spec 22: a view about one decision. Without `tipo`, the view of spec 17. */
const isDecision = (visual) => visual.tipo === 'decision';

const RULES = [
  ['resumen', 'de 2 a 4 cifras con cifra y texto', (v) => objectList(v, 2, 4, (r) => isText(String(r.cifra ?? '')) && isText(r.texto))],
  ['reparto', 'con las listas agente y persona', (v) => Boolean(v) && textList(v.agente, 1, 6) && textList(v.persona, 1, 6)],
  [
    'casos',
    'de 1 a 6 casos con kicker, proyecto, titulo, cifra, cifraTexto, de 2 a 4 filas [etiqueta, texto] y detalle',
    (v) =>
      objectList(
        v,
        1,
        6,
        (c) =>
          ['kicker', 'proyecto', 'titulo', 'cifraTexto', 'detalle'].every((k) => isText(c[k])) &&
          isText(String(c.cifra ?? '')) &&
          objectList(c.filas, 2, 4, (f) => textList(f, 2, 2)) &&
          (c.conocido === undefined || typeof c.conocido === 'boolean'),
      ),
  ],
  ['tecnicas', 'de 3 a 20 etiquetas', (v) => textList(v, 3, 20)],
  ['fallas', 'de 1 a 5 con titulo y texto', (v) => objectList(v, 1, 5, (f) => isText(f.titulo) && isText(f.texto))],
  ['errores', 'de 1 a 5 errores conocidos con titulo y texto', (v) => objectList(v, 1, 5, (f) => isText(f.titulo) && isText(f.texto))],
  ['empezar', 'de 2 a 6 pasos', (v) => textList(v, 2, 6)],
  // Optional: the steps of the working method, in order.
  [
    'metodologia',
    'de 3 a 8 pasos con nombre y texto',
    (v) => v === undefined || objectList(v, 3, 8, (f) => isText(f.nombre) && isText(f.texto)),
  ],
  // Optional: the commands (skills) that start each agent.
  [
    'comandos',
    'de 1 a 8 comandos con nombre y texto',
    (v) => v === undefined || objectList(v, 1, 8, (f) => isText(f.nombre) && isText(f.texto)),
  ],
];

/** The errors of a post's `visual` field, in Spanish. Every key is required. */
export function validateVisual(visual, file) {
  if (!visual || typeof visual !== 'object' || Array.isArray(visual)) return [`${file}: "visual" debe ser un objeto`];
  if (isDecision(visual)) return validateDecision(visual, file);
  if (visual.tipo !== undefined) return [`${file}: "visual.tipo" solo admite "decision"`];
  return RULES.filter(([key, , ok]) => !ok(visual[key])).map(([key, rule]) => `${file}: "visual.${key}" debe tener ${rule}`);
}

/** Every text of a (valid) visual view, joined: for the banned words and the reading time. */
export function visualText(visual) {
  if (isDecision(visual)) return decisionText(visual);
  return [
    ...visual.resumen.flatMap((r) => [r.cifra, r.texto]),
    ...visual.reparto.agente,
    ...visual.reparto.persona,
    ...visual.casos.flatMap((c) => [c.kicker, c.proyecto, c.titulo, c.cifra, c.cifraTexto, ...c.filas.flat(), c.detalle]),
    ...visual.tecnicas,
    ...visual.fallas.flatMap((f) => [f.titulo, f.texto]),
    ...visual.errores.flatMap((f) => [f.titulo, f.texto]),
    ...visual.empezar,
    ...(visual.metodologia ?? []).flatMap((f) => [f.nombre, f.texto]),
    ...(visual.comandos ?? []).flatMap((f) => [f.nombre, f.texto]),
  ].join(' ');
}

/** Minutes to read a text, rounded up, never less than 1. */
export const readingMinutes = (text) => Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));

const e = (value) => escapeHtml(String(value));
const list = (items, render) => items.map(render).join('\n');

/** The Visual view's HTML (markup only: the styles live in src/styles/blog-diagramas.css). */
export function renderVisual(visual) {
  if (isDecision(visual)) return renderDecision(visual);
  const resumen = list(visual.resumen, (r) => `<li><strong>${e(r.cifra)}</strong><span>${e(r.texto)}</span></li>`);
  const casos = list(
    visual.casos,
    (c) => `<article class="caso${c.conocido ? ' conocido' : ''}">
<p class="caso-cabeza"><span>${e(c.kicker)}</span><span>${e(c.proyecto)}</span></p>
<h3>${e(c.titulo)}</h3>
${c.conocido ? '<p class="insignia-conocido">Error conocido</p>\n' : ''}<p class="cifra"><strong>${e(c.cifra)}</strong><span>${e(c.cifraTexto)}</span></p>
<dl class="filas">${c.filas.map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>
<details><summary>Ver cómo se midió</summary><p>${e(c.detalle)}</p></details>
</article>`,
  );
  const numbered = (items) => list(items, (f) => `<li><strong>${e(f.titulo)}</strong><span>${e(f.texto)}</span></li>`);
  return `<section class="v-resumen" aria-labelledby="v-resumen"><h2 id="v-resumen">En 30 segundos</h2><ul>
${resumen}
</ul></section>
<section class="v-reparto" aria-labelledby="v-reparto"><h2 id="v-reparto">El agente ejecuta. La persona decide.</h2>
<div class="reparto"><div class="agente"><p>Agente</p><ul>${visual.reparto.agente.map((x) => `<li>${e(x)}</li>`).join('')}</ul></div>
<div class="persona"><p>Persona</p><ul>${visual.reparto.persona.map((x) => `<li>${e(x)}</li>`).join('')}</ul></div></div></section>
${
  visual.metodologia
    ? `<section class="v-metodo" aria-labelledby="v-metodo"><h2 id="v-metodo">Metodología de trabajo</h2><ol class="metodo">
${list(visual.metodologia, (f) => `<li><strong>${e(f.nombre)}</strong><span>${e(f.texto)}</span></li>`)}
</ol></section>
`
    : ''
}<section class="v-casos" aria-labelledby="v-casos"><h2 id="v-casos">${visual.casos.length} casos reales</h2>
${casos}
</section>
${
  visual.comandos
    ? `<section class="v-comandos" aria-labelledby="v-comandos"><h2 id="v-comandos">Un comando por encargo</h2><ul class="comandos">
${list(visual.comandos, (f) => `<li><code>${e(f.nombre)}</code><span>${e(f.texto)}</span></li>`)}
</ul></section>
`
    : ''
}<section class="v-tecnicas" aria-labelledby="v-tecnicas"><h2 id="v-tecnicas">${visual.tecnicas.length} técnicas usadas</h2>
<ul class="etiquetas-tecnicas">${visual.tecnicas.map((t) => `<li>${e(t)}</li>`).join('')}</ul></section>
<section class="v-fallas" aria-labelledby="v-fallas"><h2 id="v-fallas">Dónde fallan los agentes</h2><ol class="numerada">
${numbered(visual.fallas)}
</ol></section>
<section class="v-errores" aria-labelledby="v-errores"><h2 id="v-errores">Errores conocidos</h2><ul class="numerada conocidos">
${numbered(visual.errores)}
</ul></section>
<section class="v-empezar" aria-labelledby="v-empezar"><h2 id="v-empezar">Cómo empezar</h2><ol>
${visual.empezar.map((x) => `<li>${e(x)}</li>`).join('\n')}
</ol></section>`;
}
