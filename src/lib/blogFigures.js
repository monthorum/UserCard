// Interactive figures of a blog post (spec 16). Mermaid blocks of the Markdown become static, CSP-safe
// markup: flowcharts come from SVG files rendered once with `npm run blog:diagramas` (e2e/blog/diagramas.js),
// line charts, the donut and the timeline are drawn here. No inline styles: colors and positions live in
// src/styles/blog-diagramas.css, and the per-element delay goes in data-i (the browser script reads it).
// Every element with a detail carries data-tip="<key>"; the post page embeds the details as JSON.
import { sourceHash } from './diagramHash.js';
import { escapeHtml } from './privacy.js';

export { sourceHash };

const HASH_LINE = /^<!-- fuente-sha256: ([0-9a-f]{64}) -->\n/;

/** Splits a generated SVG file into the hash of the Mermaid block it came from and the SVG itself. */
export function readDiagram(file) {
  const match = file.match(HASH_LINE);
  return { hash: match?.[1] ?? null, svg: file.replace(HASH_LINE, '').trim() };
}

const fmt = (n) => n.toLocaleString('es-CL');
const HINT = (what) => `<p class="pista">Pasa el cursor, toca o usa el teclado sobre ${what} para ver el detalle.</p>`;

/** A flowchart: the generated SVG, plus its details keyed by `f<index>:<node id>`. */
export function flowFigure(svg, index, nodes, name) {
  const details = Object.fromEntries(Object.entries(nodes).map(([key, value]) => [`f${index}:${key}`, value]));
  const classes = ['figura', 'diagrama', 'anim', name === 'incorrecto' && 'mal', name === 'correcto' && 'bien'].filter(Boolean).join(' ');
  return { html: `<figure class="${classes}"><div class="lienzo">${svg}</div>${HINT('cada paso')}</figure>`, details };
}

/** "xychart-beta" block → title, x labels, y label and max, one value list per line. */
export function parseXyChart(src) {
  const [, yLabel, yMax] = src.match(/y-axis\s+"([^"]+)"\s+\d+\s*-->\s*(\d+)/);
  return {
    title: src.match(/title\s+"([^"]+)"/)[1],
    xs: src
      .match(/x-axis\s+\[([^\]]+)\]/)[1]
      .split(',')
      .map((t) => t.trim()),
    yLabel,
    max: Number(yMax),
    lines: [...src.matchAll(/^\s*line\s+\[([^\]]+)\]/gm)].map((m) => m[1].split(',').map(Number)),
  };
}

/** The three scenarios of the loss charts, best to worst; the stroke style is in the CSS (.serie-N). */
export const SERIES = ['Bueno', 'Medio', 'Crítico'];

/** Smallest "nice" step (1, 2, 2.5 or 5 × 10^n) that is at least `raw`. */
export function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw);
}

/** Line chart with a column per x value: each column is the focusable element that shows the values. */
export function lineChartFigure(src, id) {
  const { title, xs, yLabel, max, lines } = parseXyChart(src);
  const cumulative = /acumulad/i.test(title);
  const [W, H, L, R, T, B] = [720, 360, 70, 70, 20, 44];
  const plotW = W - L - R;
  const plotH = H - T - B;
  const x = (i) => L + (i * plotW) / (xs.length - 1);
  const y = (v) => T + (1 - v / max) * plotH;
  const step = niceStep(max / 5);
  let grid = '';
  for (let v = 0; v <= max; v += step)
    grid += `<line class="rejilla" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  xs.forEach((t, i) => (grid += `<text x="${x(i)}" y="${H - B + 22}" text-anchor="middle">${escapeHtml(t)}</text>`));
  grid += `<text transform="translate(16 ${T + plotH / 2}) rotate(-90)" text-anchor="middle">${escapeHtml(yLabel)}</text>`;
  // End labels at least 15 px apart, so close values (5 and 20) do not overlap.
  const ends = lines.map((v, k) => ({ k, v: v.at(-1), y: y(v.at(-1)) + 4 })).sort((a, b) => b.y - a.y);
  ends.forEach((e, i) => {
    if (i && ends[i - 1].y - e.y < 15) e.y = ends[i - 1].y - 15;
  });
  const series = lines
    .map((vals, k) => {
      const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
      const dots = vals.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" data-grupo="m${i}"/>`).join('');
      const end = ends.find((e) => e.k === k);
      return `<g class="serie serie-${k}"><path d="${d}"/>${dots}<text class="fin" x="${x(xs.length - 1) + 8}" y="${end.y}">${fmt(end.v)}</text></g>`;
    })
    .join('');
  const colW = plotW / (xs.length - 1);
  const details = {};
  const columns = xs
    .map((m, i) => {
      const key = `g${id}:${i}`;
      const vals = lines.map((l) => l[i]);
      const label = m.replace(/^M(\d+)$/, 'Mes $1');
      details[key] = {
        t: `${label} · ${cumulative ? 'acumulado' : 'pérdida del mes'}`,
        f: SERIES.map((name, k) => [name, `USD ${fmt(vals[k])} mil`]),
        n: `El escenario crítico ${cumulative ? 'acumula' : 'pierde'} USD ${fmt(vals[2] - vals[0])} mil más que el bueno. Datos simulados.`,
      };
      return `<rect class="columna" x="${x(i) - colW / 2}" y="${T}" width="${colW}" height="${plotH}" data-tip="${key}" data-grupo="m${i}" tabindex="0" role="button" aria-label="${escapeHtml(label)}" aria-describedby="detalle"/>`;
    })
    .join('');
  const desc = lines.map((v, k) => `${SERIES[k]}: de ${fmt(v[0])} en ${xs[0]} a ${fmt(v.at(-1))} en ${xs.at(-1)}`).join('; ');
  const legend = SERIES.map(
    (name, k) =>
      `<button type="button" aria-pressed="true" data-serie="${k}"><svg width="34" height="10" aria-hidden="true"><line class="muestra serie-${k}" x1="2" x2="32" y1="5" y2="5"/></svg>${name}</button>`,
  ).join('');
  const html = `<figure class="figura grafico anim"><figcaption class="titulo-fig">${escapeHtml(title)} <span class="tag">Datos simulados</span></figcaption>
<div class="leyenda" role="group" aria-label="Mostrar u ocultar escenarios">${legend}</div>
<div class="lienzo"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="gt${id} gd${id}"><title id="gt${id}">${escapeHtml(title)}</title><desc id="gd${id}">${escapeHtml(desc)}.</desc>
<defs><clipPath id="revelar${id}"><rect class="revelar" x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>
${grid}<g clip-path="url(#revelar${id})">${series}</g>${columns}</svg></div>
${HINT('cada mes')}</figure>`;
  return { html, details };
}

/** "pie" block → donut with a legend; `names` gives the long name of each slice for its detail. */
export function pieFigure(src, names = {}) {
  const title = src.match(/title\s+(.+)/)[1].trim();
  const items = [...src.matchAll(/"([^"]+)"\s*:\s*(\d+)/g)].map((m) => ({ label: m[1], v: Number(m[2]) }));
  const total = items.reduce((a, b) => a + b.v, 0);
  const [cx, cy, r, r0] = [130, 130, 120, 72];
  const pt = (a, rad) => `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  let a0 = -Math.PI / 2;
  const details = {};
  const slices = items
    .map((it, k) => {
      const a1 = a0 + (it.v / total) * 2 * Math.PI;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const d = `M${pt(a0, r)} A${r} ${r} 0 ${big} 1 ${pt(a1, r)} L${pt(a1, r0)} A${r0} ${r0} 0 ${big} 0 ${pt(a0, r0)} Z`;
      a0 = a1;
      it.pct = Math.round((it.v / total) * 100);
      details[`p:${k}`] = {
        t: names[it.label] ?? it.label,
        f: [
          ['Monto', `USD ${fmt(it.v)} mil`],
          ['Del total', `${it.pct} %`],
          ['Escenario', 'Crítico, primeros 12 meses'],
        ],
        n: 'Datos simulados.',
      };
      return `<path class="porcion tono-${k}" d="${d}" data-i="${k}" data-tip="p:${k}" data-grupo="s${k}" tabindex="0" role="button" aria-label="${escapeHtml(it.label)}" aria-describedby="detalle"/>`;
    })
    .join('');
  const legend = items
    .map(
      (it, k) =>
        `<li data-tip="p:${k}" data-grupo="s${k}" tabindex="0" aria-describedby="detalle"><span class="muestra tono-${k}"></span><span>${escapeHtml(it.label)}</span><span class="valor">${fmt(it.v)} · ${it.pct} %</span></li>`,
    )
    .join('');
  const html = `<figure class="figura pastel anim"><figcaption class="titulo-fig">${escapeHtml(title)} <span class="tag">Datos simulados</span></figcaption>
<svg viewBox="0 0 260 260" width="260" height="260" role="img" aria-label="${escapeHtml(title)}: total USD ${fmt(total)} mil">${slices}<text class="centro" x="${cx}" y="${cy + 4}" text-anchor="middle">${fmt(total)}</text><text class="centro-sub" x="${cx}" y="${cy + 24}" text-anchor="middle">miles de USD</text></svg>
<ul class="leyenda-pastel">${legend}</ul>
<div class="pie-figura">${HINT('cada porción')}</div></figure>`;
  return { html, details };
}

const shortDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "timeline" block → an ordered list of milestones; `items` gives each one's date, event and detail rows. */
export function timelineFigure(src, items) {
  const title = src.match(/title\s+(.+)/)[1].trim();
  const details = {};
  const list = items
    .map((e, k) => {
      details[`t:${k}`] = { t: e.evento, f: e.f, fecha: e.fecha };
      return `<li data-tip="t:${k}" data-fecha="${e.fecha}" data-i="${k}" tabindex="0" aria-describedby="detalle"><time datetime="${e.fecha}">${shortDate(e.fecha)}</time>${escapeHtml(e.evento)}</li>`;
    })
    .join('');
  const html = `<figure class="figura linea anim"><figcaption class="titulo-fig">${escapeHtml(title)}</figcaption><ol class="linea-tiempo">${list}</ol>${HINT('cada hito')}</figure>`;
  return { html, details };
}

/**
 * Renders every Mermaid block of a post, in order. `assets` = { diagrams: [svg file…], details: {flows, timeline,
 * pieNames} }. Throws when a flowchart has no SVG, or its SVG was made from another version of the block.
 */
export function makeFigureRenderer(post, assets) {
  let flow = 0;
  let chart = 0;
  const details = {};
  const render = (lang, text) => {
    if (lang !== 'mermaid') return undefined;
    let out;
    if (text.startsWith('flowchart')) {
      const file = assets.diagrams[flow];
      const spec = assets.details.flows[flow];
      if (!file || !spec)
        throw new Error(`${post.slug}: falta el SVG o los detalles del flujo ${flow + 1}; ejecuta npm run blog:diagramas`);
      const { hash, svg } = readDiagram(file);
      if (hash !== sourceHash(text))
        throw new Error(`${post.slug}: el flujo ${flow + 1} cambió y su SVG no se regeneró; ejecuta npm run blog:diagramas`);
      out = flowFigure(svg, flow, spec.nodes, spec.name);
      flow += 1;
    } else if (text.startsWith('xychart')) {
      out = lineChartFigure(text, chart);
      chart += 1;
    } else if (text.startsWith('pie')) out = pieFigure(text, assets.details.pieNames);
    else if (text.startsWith('timeline')) out = timelineFigure(text, assets.details.timeline);
    else return undefined;
    Object.assign(details, out.details);
    return out.html;
  };
  return { render, details };
}
