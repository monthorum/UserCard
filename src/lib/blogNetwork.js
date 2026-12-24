// Spec 21: the network of a report post. Each clue is a node; a question appears where two or more clues
// meet. The drawing shows the links at a glance and the numbered list below says the same in words.
import { ICONS, icon } from './blogIcons.js';
import { isText, objectList } from './blogRules.js';
import { escapeHtml as e } from './privacy.js';

const MAX_LABEL = 12; // longer names would reach the lines at the width of a phone
const SIZE = { width: 360, row: 54, clueX: 24, lineStart: 128, questionX: 330 };

const isClue = (n) => ICONS.includes(n.icono) && isText(n.nombre) && n.nombre.length <= MAX_LABEL && isText(n.dato);

/** True when every clue is well formed and each connection joins from 2 to 3 of them by name. */
export function isNetwork(red) {
  if (!red || !isText(red.titulo) || !isText(red.intro) || !isText(red.cierre) || !objectList(red.nodos, 3, 8, isClue)) return false;
  const names = red.nodos.map((n) => n.nombre);
  return objectList(
    red.conexiones,
    2,
    6,
    (c) => objectList(c.une, 2, 3, (name) => names.includes(name)) && isText(c.pregunta) && isText(c.hallazgo),
  );
}

export const networkText = (red) => [
  red.titulo,
  red.intro,
  ...red.nodos.flatMap((n) => [n.nombre, n.dato]),
  ...red.conexiones.flatMap((c) => [...c.une, c.pregunta, c.hallazgo]),
  red.cierre,
];

function drawing({ nodos, conexiones }) {
  const height = nodos.length * SIZE.row;
  const clueY = new Map(nodos.map((n, i) => [n.nombre, SIZE.row * (i + 0.5)]));
  const questionY = (i) => (height / conexiones.length) * (i + 0.5);
  const middle = (SIZE.lineStart + SIZE.questionX) / 2;
  const lines = conexiones.flatMap((c, i) =>
    c.une.map((name) => {
      const [from, to] = [clueY.get(name), questionY(i)];
      return `<path d="M${SIZE.lineStart} ${from}C${middle} ${from} ${middle} ${to} ${SIZE.questionX - 18} ${to}"/>`;
    }),
  );
  const clues = nodos.map((n) => {
    const y = clueY.get(n.nombre);
    return `<g><circle cx="${SIZE.clueX}" cy="${y}" r="18"/><g transform="translate(${SIZE.clueX - 10} ${y - 10})">${icon(n.icono)}</g><text x="${SIZE.clueX + 26}" y="${y + 4}">${e(n.nombre)}</text></g>`;
  });
  const questions = conexiones.map(
    (c, i) =>
      `<g class="pregunta"><circle cx="${SIZE.questionX}" cy="${questionY(i)}" r="18"/><text x="${SIZE.questionX}" y="${questionY(i) + 5}" text-anchor="middle">${i + 1}</text></g>`,
  );
  return `<svg class="red-dibujo" viewBox="0 0 ${SIZE.width} ${height}" role="img" aria-label="Red que une ${nodos.length} antecedentes con ${conexiones.length} preguntas. La lista de abajo explica cada unión.">
<g class="red-lineas">${lines.join('')}</g>
${[...clues, ...questions].join('\n')}
</svg>`;
}

/** The section with the drawing, the clues and the questions that came out of joining them. */
export const renderNetwork = (red) => `<section class="i-red" aria-labelledby="i-red" data-testid="red"><h2 id="i-red">${e(red.titulo)}</h2>
<p class="muted">${e(red.intro)}</p>
${drawing(red)}
<ol class="red-preguntas">
${red.conexiones.map((c) => `<li><p class="une">${c.une.map(e).join(' + ')}</p><h3>${e(c.pregunta)}</h3><p>${e(c.hallazgo)}</p></li>`).join('\n')}
</ol>
<details><summary>Qué aportó cada antecedente</summary><dl>
${red.nodos.map((n) => `<div><dt>${e(n.nombre)}</dt><dd>${e(n.dato)}</dd></div>`).join('\n')}
</dl></details>
<p class="cierre">${e(red.cierre)}</p></section>`;
