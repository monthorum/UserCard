// Spec 22: the HTML of the comic. Pure functions from the script (story.js) and a path to markup; the texts
// are ours, so they can carry a <b>. No style attributes: the site's CSP does not allow them.
import { tabLabel } from './Cards.js';
import { DECISIONS, ENDINGS, CLOSINGS, FACTS, INTRO, MORAL, NAMES, NOTEBOOK, PROLOGUE } from './story.js';
import { KEYS, Path, SENT, WALK } from './Path.js';
import { BREAD } from './ink.js';
import { closingScene, coverScene, endingScene, extraScene, optionScene, plopScene, prologueScene } from './scenes.js';

const SHOUT = /^¡[^!]*!$/;

/** A speech balloon. Clintongs talks from the left and Wilssoons from the right, unless `flip` says otherwise. */
export function balloon({ who, text, kind }, { voice, flip = false } = {}) {
  const type = kind || voice || (SHOUT.test(text) ? 'grito' : 'habla-normal');
  const right = (who === 'E') !== flip;
  return `<span class="habla ${type}${right ? ' der' : ''}"><span class="globo"><b>${NAMES[who]}</b>${text}</span></span>`;
}

const SNORE = '<span class="ronca" role="img" aria-label="Zzzz"><i>z</i><i>z</i><i>Z</i><i>Z</i></span>';

const signals = (message) =>
  `<ul class="ocho" aria-label="Ejemplo de mensaje: ${[...message].join(' ')}">${[...message]
    .map((s) => (s === '1' ? '<li class="si"><b>1</b>toc</li>' : '<li><b>0</b>...</li>'))
    .join('')}</ul>`;

const notebook = () =>
  `<div class="libreta"><b>La libreta de Wilssoons</b><ul>${NOTEBOOK.map(([code, text]) => `<li><code>${code}</code>${text}</li>`).join('')}</ul><p>Y otros 66 mensajes. Ninguno es sobre pan.</p></div>`;

/** One block of the cap of a panel: a note, a balloon, or one of the drawings made of text. */
function block(item) {
  if (item.note) return `<p class="nota">${item.note}</p>`;
  if (item.problem) return `<ol class="problema">${item.problem.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  if (item.risk) return `<p class="riesgo">${item.risk}</p>`;
  if (item.signals) return signals(item.signals);
  if (item.notebook) return notebook();
  if (item.snore) return balloon({ who: item.snore, text: SNORE, kind: 'radio' });
  return balloon(item);
}

const panel = ({ scene, caption, strip, blocks }) =>
  `<section class="panel">${caption ? `<span class="cartela${strip ? ' franja' : ''}">${caption}</span>` : ''}<div>${prologueScene(scene)}</div><div class="cap">${blocks.map(block).join('')}</div></section>`;

/** Everything that is on the page before the first decision, and the empty places for the rest. */
export function shell() {
  const [first, second, ...rest] = PROLOGUE.map(panel);
  return `<h2 class="oculto" tabindex="-1">¿Y el pan de Pascua? Un cómic con 17 finales</h2>
<section class="panel cover"><div class="portada">${coverScene()}<button type="button" class="pausa" data-action="pause" aria-pressed="false">Pausar</button></div>
<div class="cap"><p class="nota">${INTRO}</p></div></section>
<h2 class="capitulo">Cómo empezó todo</h2>
<div class="two">${first}${second}</div>${rest.join('')}
<div class="historia" data-place="story"></div>
<div class="final" data-place="ending"></div>
<div class="matriz" data-place="matrix"></div>
<div class="cierres" data-place="closing"></div>`;
}

export const startButton = () => '<p><button type="button" class="btn" data-action="begin">Empezar a decidir</button></p>';

const optionButton = (option, index) =>
  `<button type="button" class="panel op" data-action="choose" data-index="${index}" data-code="${option.code}">${optionScene(option.code)}<span class="cap">${option.lines
    .map((line) => balloon(line, { voice: 'radio' }))
    .join('')}<span class="elige">Elegir: ${option.name.toLowerCase()}</span></span></button>`;

const nameOf = (code, i) => DECISIONS[i].options.find((option) => option.code === code).name;

/** How far the reader is. While playing, the last answer can be changed; at the end, the whole path is listed. */
export function trail(codes, open) {
  const names = codes.map(nameOf);
  const steps = DECISIONS.map((_, i) => `<i${i < codes.length ? ' class="ya"' : ''}></i>`).join('');
  const undo = names.length ? `<button type="button" class="undo" data-action="undo">Cambiar: ${names.at(-1).toLowerCase()}</button>` : '';
  const head = open ? `<p><b>Decisión ${codes.length + 1} de ${DECISIONS.length}</b>${undo}</p>` : '<p><b>Tu camino</b></p>';
  const list = open ? '' : `<ol>${names.map((name) => `<li>${name}</li>`).join('')}</ol>`;
  return `<div class="camino">${head}<div class="pasos" aria-hidden="true">${steps}</div>${list}</div>`;
}

/** The open decision: who decides, what they think and the two cards. */
export function decision(codes) {
  const index = codes.length;
  const { who, thought, options } = DECISIONS[index];
  const tabs = options
    .map(
      ({ name }, i) =>
        `<button type="button" data-action="show" data-order="${i}" data-name="${name}" aria-current="${i === 0}">${tabLabel(name, i === 0)}</button>`,
    )
    .join('');
  return `<section class="decision" data-question="${index}">${trail(codes, true)}<h2 class="ask" tabindex="-1"><span class="decide">¿Qué decisión crees que debería tomar ${NAMES[who]}?</span>${balloon({ who, text: thought, kind: 'piensa' })}</h2>
<div class="cartas">${options.map((option) => optionButton(option, index)).join('')}</div><div class="turnos" role="group" aria-label="Ver o elegir una opción">${tabs}</div></section>`;
}

const row = (name, reading, reference) =>
  `<span>${name}</span>${Array.from({ length: 8 }, (_, i) => {
    if (i >= reading.length) return '<b class="none">·</b>';
    const state = reference ? (reading[i] === reference[i] ? ' class="bien"' : ' class="err"') : '';
    return `<b${state}>${reading[i]}</b>`;
  }).join('')}`;

const bread = (key) =>
  `<span class="pan"><svg viewBox="-32 -28 64 54" aria-hidden="true">${BREAD}</svg><span><b>Estado del pan de Pascua</b>${ENDINGS[key].bread}</span></span>`;

/** What Clintongs and Wilssoons say in an ending. If Wilssoons is in the drawing, the balloons change side. */
export function endingTalk(key) {
  const { lines, arm } = ENDINGS[key];
  return (
    lines.map((line) => (line.panel ? `<span class="salto">${extraScene(key)}</span>` : balloon(line, { flip: arm === 'ear' }))).join('') +
    bread(key)
  );
}

const luck = (path) =>
  path.walks
    ? 'Sin envío no hay nada que medir.'
    : `¿Y si fue suerte? Adivinando, acertarías lo mismo o más el ${path.chanceText} de las veces. ${path.trusted ? 'Es muy poco: no fue suerte.' : 'Es demasiado: pudo ser suerte.'}`;

/** The ending of a path: the panel, what was heard, what can be said and what it teaches. */
export function endingPage(path) {
  const ending = ENDINGS[path.key];
  const heard = path.walks
    ? ''
    : `<section class="cap"><h3>Lo que mandó Clintongs y lo que escuchó Wilssoons</h3><div class="bits">${row(NAMES.N, SENT)}${row(NAMES.E, path.reading, SENT)}</div><p>Con borde segmentado, las señales equivocadas. Con un punto, las que no se grabaron.</p></section>`;
  return `<section class="panel fin"><h2 class="cartela" tabindex="-1">Final ${path.number}: ${ending.title}</h2>${endingScene(path, ending)}<div class="cap">${endingTalk(path.key)}</div></section>
${heard}<section class="facts"><div class="cap"><p class="big">${path.score}</p><p>${luck(path)}</p></div><div class="cap"><h3>Qué puedes asegurar</h3><p>${ending.proves}</p></div></section>
<section class="cap prueba-real"><h3>En tus pruebas</h3><p>${ending.lesson}</p></section>
<section class="cap comparar" data-place="compare"></section>`;
}

const TRUST = Object.freeze({ más: 'confiar más', igual: 'igual', menos: 'confiar menos' });
const capital = (text) => text[0].toUpperCase() + text.slice(1);

const comparison = (path, other, guess, why) => {
  const real = path.compare(other);
  const right = guess === real;
  return `<div class="diferencia"><p class="big ${right ? 'calza' : 'no-calza'}" tabindex="-1">${right ? 'Calza' : 'No calza'}</p><p>Esperabas: ${TRUST[guess]}. Resultado: ${TRUST[real]}.</p>
<div class="facts"><div class="cap"><h3>Tu final: ${ENDINGS[path.key].title}</h3><p>${path.score}, azar ${path.chanceText}</p></div><div class="cap"><h3>El otro: ${ENDINGS[other.key].title}</h3><p>${other.walks ? 'Sin mensaje' : `${other.score}, azar ${other.chanceText}`}</p></div></div>
<div class="panel">${endingScene(other, ENDINGS[other.key])}<div class="cap">${endingTalk(other.key)}</div></div><p>${why}</p></div>`;
};

/** "What if": change one decision, bet, and see the other ending. */
export function compare(path, picked, guess) {
  const title = '<h3>¿Y si hubieras decidido otra cosa?</h3>';
  if (path.walks)
    return `${title}<p>Con la otra respuesta a la primera pregunta se abrían 16 finales más. Prueba otro camino y compáralo con este.</p>`;
  const taken = `H${path.key}`;
  const choices = DECISIONS.map(({ who, options }, i) => {
    const other = options.find((option) => option.code !== taken[i]);
    return `<button type="button" data-action="pick" data-index="${i}" aria-pressed="${picked === i}"><b>${NAMES[who]}</b>${other.name}</button>`;
  }).join('');
  const intro = `${title}<p>Cambia una sola decisión, de Clintongs o de Wilssoons. Todo lo demás queda igual.</p><div class="chips">${choices}</div>`;
  if (picked === null) return intro;
  const bets = Object.entries(TRUST)
    .map(
      ([value, text]) =>
        `<button type="button" data-action="guess" data-guess="${value}" aria-pressed="${guess === value}"${guess ? ' disabled' : ''}>${capital(text)}</button>`,
    )
    .join('');
  return `${intro}<p>Antes de mirar, apuesta: ¿podrías confiar más, igual o menos en el resultado?</p><div class="chips">${bets}</div>${guess ? comparison(path, path.neighbor(picked), guess, DECISIONS[picked].why) : ''}`;
}

const COLUMNS = Object.freeze({ CS: 'Calma, 2 sensores', CN: 'Calma, 1 sensor', FS: 'Viento, 2 sensores', FN: 'Viento, 1 sensor' });
const ROWS = Object.freeze({ DP: 'Adentro y pesa', DM: 'Adentro y mazo', AP: 'Afuera y pesa', AM: 'Afuera y mazo' });

/** The matrix of endings: the ones already seen can be opened. */
export function matrix(path, seen) {
  const near = path.walks ? [] : [1, 2, 3, 4].map((i) => path.neighbor(i).key);
  const cell = (key) => {
    const { number, score } = new Path(key);
    const known = seen.has(key);
    const place = key === path.key ? ' here' : near.includes(key) ? ' near' : '';
    const text = known ? (key === WALK ? '17: La grieta' : `${number}<small>${score}</small>`) : key === WALK ? '17: ?' : '?';
    return `<button type="button" data-action="read" data-key="${key}" class="celda${known ? ' seen' : ''}${place}${key === WALK ? ' x' : ''}"${known ? '' : ' disabled'} aria-label="Final ${number}${known ? `: ${ENDINGS[key].title}` : ', sin descubrir'}">${text}</button>`;
  };
  const rows = Object.entries(ROWS).map(
    ([r, name]) =>
      `<div>${name}</div>${Object.keys(COLUMNS)
        .map((c) => cell(r + c))
        .join('')}`,
  );
  return `<section><h2>Tu matriz de prueba</h2><p>Has visto ${seen.size} de ${KEYS.length} finales. Bajar caminando termina la historia, así que ocupa una sola casilla.</p>
<div class="matrix"><div></div>${Object.values(COLUMNS)
    .map((c) => `<div>${c}</div>`)
    .join('')}${rows.join('')}${cell(WALK)}</div>
<p>En blanco, tu final. Con línea segmentada, los que quedan a una sola decisión de distancia. Toca una casilla que ya descubriste para leerla.</p>
<div class="cap leida" data-place="read" aria-live="polite"></div>
<div class="row"><button type="button" class="btn" data-action="again">Probar otro camino</button><button type="button" class="btn alt" data-action="all">Mostrar todos los finales</button></div></section>`;
}

/** An ending read from the matrix. */
export const cellText = (key) => {
  const { title, proves, lesson } = ENDINGS[key];
  return `<h3>Final ${new Path(key).number}: ${title}</h3>${endingTalk(key)}<p>Qué puedes asegurar: ${proves}</p><p>En tus pruebas: ${lesson}</p>`;
};

/** The reflection, the Christmas panel with its last joke, and what is real and what is not. */
export function closing(path) {
  const kind = ENDINGS[path.key].plane === 'land' ? 'land' : 'stay';
  const { caption, lines } = CLOSINGS[kind];
  return `<section class="moral"><h2>${MORAL.title}</h2>${MORAL.text.map((p) => `<p>${p}</p>`).join('')}</section>
<section class="panel"><span class="cartela">${caption}</span><div>${closingScene(kind)}</div><div class="cap">${lines.map((line) => balloon(line)).join('')}</div><div class="plop">${plopScene(kind)}</div></section>
<details class="cap"><summary>Qué es real y qué es inventado</summary>${FACTS.map((p) => `<p>${p}</p>`).join('')}</details>`;
}
