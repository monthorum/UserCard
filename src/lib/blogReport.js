// Spec 21: the Visual view of a post told as a test report (`visual.tipo: informe`): what was promised,
// the decision, the requirements, each test case with its result, the network of clues, the hypotheses
// and a checklist. Like blogVisual.js, it validates the field and renders it, only at build time.
import { ICONS, icon } from './blogIcons.js';
import { isNetwork, networkText, renderNetwork } from './blogNetwork.js';
import { isText, objectList, textList } from './blogRules.js';
import { escapeHtml as e } from './privacy.js';

/** The results of a test case: its name and its icon. The color comes from the stylesheet, never alone. */
export const RESULTS = {
  pasa: ['Pasa', 'pasa'],
  falla: ['Falla', 'falla'],
  'no-concluye': ['No concluye', 'duda'],
  bloqueado: ['Bloqueado', 'pausa'],
};

const isResult = (value) => Object.hasOwn(RESULTS, value);
const isCard = (x) => ICONS.includes(x.icono) && isText(x.titulo) && isText(x.texto);
const isCase = (c) =>
  ICONS.includes(c.icono) && isResult(c.resultado) && ['titulo', 'esperaba', 'encontre', 'como'].every((k) => isText(c[k]));

const RULES = [
  ['aviso', 'un texto', isText],
  [
    'oferta',
    'empresa, lema y de 3 a 8 promesas con texto y resultado',
    (v) =>
      Boolean(v) && isText(v.empresa) && isText(v.lema) && objectList(v.promesas, 3, 8, (p) => isText(p.texto) && isResult(p.resultado)),
  ],
  ['decision', 'titulo y texto', (v) => Boolean(v) && isText(v.titulo) && isText(v.texto)],
  ['requisitos', 'de 2 a 4 tarjetas con icono, titulo y texto', (v) => objectList(v, 2, 4, isCard)],
  ['pruebas', 'de 3 a 12 casos con icono, titulo, resultado, esperaba, encontre y como', (v) => objectList(v, 3, 12, isCase)],
  ['red', 'titulo, intro, cierre, de 3 a 8 nodos (nombre de hasta 12 letras) y de 2 a 6 conexiones entre ellos', isNetwork],
  [
    'hipotesis',
    'de 1 a 6 con icono, titulo, texto, conclusion y descartada',
    (v) => objectList(v, 1, 6, (h) => isCard(h) && isText(h.conclusion) && typeof h.descartada === 'boolean'),
  ],
  [
    'bloques',
    'de 1 a 6 con titulo, intro y de 2 a 4 tarjetas',
    (v) => objectList(v, 1, 6, (b) => isText(b.titulo) && isText(b.intro) && objectList(b.tarjetas, 2, 4, isCard)),
  ],
  ['lista', 'titulo, intro y de 3 a 15 puntos', (v) => Boolean(v) && isText(v.titulo) && isText(v.intro) && textList(v.puntos, 3, 15)],
];

/** The errors of a report's `visual` field, in Spanish. Every key is required. */
export const validateReport = (visual, file) =>
  RULES.filter(([key, , ok]) => !ok(visual[key])).map(([key, rule]) => `${file}: "visual.${key}" debe tener ${rule}`);

const cardText = (x) => [x.titulo, x.texto];

/** Every text of a (valid) report, joined: for the banned words and the reading time. */
export function reportText(visual) {
  const { oferta, decision, lista } = visual;
  return [
    visual.aviso,
    oferta.empresa,
    oferta.lema,
    ...oferta.promesas.map((p) => p.texto),
    ...cardText(decision),
    ...visual.requisitos.flatMap(cardText),
    ...visual.pruebas.flatMap((c) => [c.titulo, c.esperaba, c.encontre, c.como]),
    ...networkText(visual.red),
    ...visual.hipotesis.flatMap((h) => [...cardText(h), h.conclusion]),
    ...visual.bloques.flatMap((b) => [b.titulo, b.intro, ...b.tarjetas.flatMap(cardText)]),
    lista.titulo,
    lista.intro,
    ...lista.puntos,
  ].join(' ');
}

const list = (items, render) => items.map(render).join('\n');
const result = (name) => `<span class="resultado">${icon(RESULTS[name][1])}${RESULTS[name][0]}</span>`;
const cards = (items) =>
  `<ul class="tarjetas">\n${list(items, (x) => `<li>${icon(x.icono)}<h3>${e(x.titulo)}</h3><p>${e(x.texto)}</p></li>`)}\n</ul>`;

/** How many cases ended with each result, in the order of RESULTS and without the empty ones. */
const totals = (cases) =>
  Object.keys(RESULTS)
    .map((name) => [name, cases.filter((c) => c.resultado === name).length])
    .filter(([, count]) => count > 0);

const testCase = (c) => `<article class="prueba r-${c.resultado}">
<header>${icon(c.icono)}<h3>${e(c.titulo)}</h3>${result(c.resultado)}</header>
<dl><div><dt>Esperaba</dt><dd>${e(c.esperaba)}</dd></div><div><dt>Encontré</dt><dd>${e(c.encontre)}</dd></div></dl>
<details><summary>Cómo lo probé</summary><p>${e(c.como)}</p></details>
</article>`;

const hypothesis = (h) =>
  `<li>${icon(h.icono)}<h3>${h.descartada ? `<s>${e(h.titulo)}</s>` : e(h.titulo)}</h3><p>${e(h.texto)}</p><p class="conclusion">${e(h.conclusion)}</p></li>`;

const block = (b, i) => `<section aria-labelledby="i-bloque-${i}"><h2 id="i-bloque-${i}">${e(b.titulo)}</h2>
<p class="muted">${e(b.intro)}</p>
${cards(b.tarjetas)}</section>`;

const checklist = (
  lista,
) => `<section class="i-lista" aria-labelledby="i-lista" data-lista data-testid="lista"><h2 id="i-lista">${e(lista.titulo)}</h2>
<p class="muted">${e(lista.intro)}</p>
<ul>
${list(lista.puntos, (p, i) => `<li><input type="checkbox" id="punto-${i}" /><label for="punto-${i}">${e(p)}</label></li>`)}
</ul>
<div class="lista-estado" data-lista-estado hidden><p role="status"><strong data-lista-total></strong> <span data-lista-consejo></span></p>
<button type="button" data-lista-copiar>Copiar la lista</button><button type="button" data-lista-borrar>Borrar marcas</button></div></section>`;

/** The report's HTML (markup only: the styles live in src/styles/blog-diagramas.css). */
export function renderReport(visual) {
  const { oferta, decision, pruebas } = visual;
  return `<p class="aviso-caso">${e(visual.aviso)}</p>
<section class="i-oferta" aria-labelledby="i-oferta"><h2 id="i-oferta">${e(oferta.empresa)}</h2>
<p>${e(oferta.lema)}</p><ul>
${list(oferta.promesas, (p) => `<li class="r-${p.resultado}"><span>${e(p.texto)}</span>${result(p.resultado)}</li>`)}
</ul></section>
<section class="i-decision" aria-labelledby="i-decision"><h2 id="i-decision">${e(decision.titulo)}</h2>
<p>${e(decision.texto)}</p>
<ul class="totales" aria-label="Resultado de los ${pruebas.length} casos de prueba">
${list(totals(pruebas), ([name, count]) => `<li class="r-${name}"><strong>${count}</strong>${result(name)}</li>`)}
</ul></section>
<section aria-labelledby="i-requisitos"><h2 id="i-requisitos">Primero, qué tenía que cumplir</h2>
${cards(visual.requisitos)}</section>
<section aria-labelledby="i-pruebas"><h2 id="i-pruebas">${pruebas.length} casos de prueba</h2>
${list(pruebas, testCase)}</section>
${renderNetwork(visual.red)}
<section aria-labelledby="i-hipotesis"><h2 id="i-hipotesis">También probé mis sospechas</h2><ul class="tarjetas hipotesis">
${list(visual.hipotesis, hypothesis)}
</ul></section>
${list(visual.bloques, block)}
${checklist(visual.lista)}`;
}
