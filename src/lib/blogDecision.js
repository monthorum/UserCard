// Spec 22: the "decision" kind of Visual view: a notice, the figures, what each trial read, the decision it
// led to and how the piece was made. Validated and rendered at build time, like the other views.
import { escapeHtml } from './privacy.js';
import { isText, objectList } from './blogRules.js';

const SIGNALS = 8;
const pairs = (list, min, max) => objectList(list, min, max, (x) => isText(x.nombre) && isText(x.texto));

const RULES = [
  ['aviso', 'un texto', isText],
  ['resumen', 'de 2 a 4 cifras con cifra y texto', (v) => objectList(v, 2, 4, (r) => isText(String(r.cifra ?? '')) && isText(r.texto))],
  [
    'lecturas',
    `de 2 a 5 lecturas con caso, aciertos (de 0 a ${SIGNALS}), azar y sirve`,
    (v) =>
      objectList(
        v,
        2,
        5,
        (r) =>
          isText(r.caso) &&
          Number.isInteger(r.aciertos) &&
          r.aciertos >= 0 &&
          r.aciertos <= SIGNALS &&
          isText(r.azar) &&
          typeof r.sirve === 'boolean',
      ),
  ],
  ['decision', 'titulo y texto', (v) => Boolean(v) && isText(v.titulo) && isText(v.texto)],
  ['metodo', 'de 2 a 6 puntos con nombre y texto', (v) => pairs(v, 2, 6)],
];

/** The errors of a decision view, in Spanish. */
export const validateDecision = (visual, file) =>
  RULES.filter(([key, , ok]) => !ok(visual[key])).map(([key, rule]) => `${file}: "visual.${key}" debe tener ${rule}`);

/** Every text of a (valid) decision view, joined: for the banned words and the reading time. */
export const decisionText = (visual) =>
  [
    visual.aviso,
    ...visual.resumen.flatMap((r) => [r.cifra, r.texto]),
    ...visual.lecturas.flatMap((r) => [r.caso, r.azar]),
    visual.decision.titulo,
    visual.decision.texto,
    ...visual.metodo.flatMap((m) => [m.nombre, m.texto]),
  ].join(' ');

const e = (value) => escapeHtml(String(value));

/** The bar's length goes in a class (b0 to b8): the CSP allows no style attributes. */
const reading = ({ caso, aciertos, azar, sirve }) =>
  `<li class="${sirve ? 'ok' : 'mal'}"><p><strong>${e(caso)}</strong><span>${aciertos} de ${SIGNALS} · azar ${e(azar)} · ${sirve ? 'sirve' : 'no sirve'}</span></p><i class="b${aciertos}"></i></li>`;

export const renderDecision = (visual) => `<p class="aviso-ficcion"><strong>${e(visual.aviso)}</strong></p>
<section class="v-resumen" aria-labelledby="v-resumen"><h2 id="v-resumen">En 30 segundos</h2><ul>
${visual.resumen.map((r) => `<li><strong>${e(r.cifra)}</strong><span>${e(r.texto)}</span></li>`).join('\n')}
</ul></section>
<section class="v-lecturas" aria-labelledby="v-lecturas"><h2 id="v-lecturas">Lo que dijo la simulación</h2><ul class="barras">
${visual.lecturas.map(reading).join('\n')}
</ul></section>
<section class="v-decision" aria-labelledby="v-decision"><h2 id="v-decision">Decisión: ${e(visual.decision.titulo)}</h2><p>${e(visual.decision.texto)}</p></section>
<section class="v-hecho" aria-labelledby="v-hecho"><h2 id="v-hecho">Cómo se hizo</h2><ol class="metodo">
${visual.metodo.map((m) => `<li><strong>${e(m.nombre)}</strong><span>${e(m.texto)}</span></li>`).join('\n')}
</ol></section>`;
