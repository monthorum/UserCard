// Spec 22: the pen of the comic. Each function returns a piece of SVG in black, white and gray, as text.
// The CSP forbids style attributes, so a delay goes in data-r and Motion.js applies it.
export const INK = '#0b0b0b';
export const GRAY = '#9a9a9a';
export const PAPER = '#ffffff';
export const HEIGHT = 228;

const FONT = 'font-family="Inter,system-ui,sans-serif" font-weight="900"';
const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');

/** A drawing with its text alternative; without one it is decoration and screen readers skip it. */
export const svg = (height, body, label) =>
  `<svg viewBox="0 0 360 ${height}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** Repeatable random numbers: the same seed always draws the same snow. */
export const random = (seed) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/** Snow pushed by the wind. */
export function blizzard(count, seed, height = 190) {
  const next = random(seed);
  const flakes = times(count, () => {
    const [x, y, l, w] = [next() * 360, next() * height, 14 + next() * 26, 1 + next() * 2].map((v) => +v.toFixed(1));
    return `<path d="M${x} ${y}l${l} ${+(l * 0.18).toFixed(1)}" stroke="#fff" stroke-width="${w}"/>`;
  });
  return `<g class="an-viento">${flakes}<g transform="translate(-360 0)">${flakes}</g></g>`;
}

/** Snow that falls slowly. The styles move it exactly 190 units, the height of the frame. */
export function snowfall(seed) {
  const next = random(seed);
  const flakes = times(16, () => {
    const [x, y, r] = [next() * 360, next() * 190, 0.8 + next() * 1.6].map((v) => +v.toFixed(1));
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  });
  return `<g class="an-cae">${flakes}<g transform="translate(0 -190)">${flakes}</g></g>`;
}

/** An onomatopoeia. */
export const sound = (x, y, text, size = 34, angle = -8) =>
  `<g class="an-sfx"><text x="${x}" y="${y}" transform="rotate(${angle} ${x} ${y})" ${FONT} font-style="italic" font-size="${+(size * 0.78).toFixed(1)}" fill="${INK}" stroke="#fff" stroke-width="7" paint-order="stroke">${text}</text></g>`;

/** A row of lights on the runway. */
export const flares = (x, y, count) =>
  times(
    count,
    (i) =>
      `<g transform="translate(${x + i * 24} ${y})"><path d="M0 0v-9" stroke="${INK}" stroke-width="4"/><path class="an-llama" d="M0 -8q-8 -9 0 -20q8 11 0 20z" fill="${GRAY}" stroke="${INK}" stroke-width="2"/></g>`,
  );

/** The vibration that travels through the ice. */
export const waves = (x, y, count) =>
  times(
    count,
    (i) =>
      `<path class="an-onda" data-r="${(i * 0.2).toFixed(1)}s" d="M${x + 26 + i * 22} ${y - 14 - i * 5}q${9 + i * 3} ${14 + i * 5} 0 ${28 + i * 10}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="7 7"/>`,
  );

/** Rays of a hit or an idea, around a point. */
export const rays = (cx, cy, inner, outer, count, color = '#fff') =>
  `<g class="an-grito" stroke="${color}" stroke-width="2.5">${times(count, (i) => {
    const angle = (i / count) * 6.283 + 0.1;
    const from = inner * (i % 2 ? 1 : 0.86);
    const at = (r) => `${(cx + Math.cos(angle) * r).toFixed(1)} ${(cy + Math.sin(angle) * r).toFixed(1)}`;
    return `<path d="M${at(from)}L${at(outer)}"/>`;
  })}</g>`;

/** Speed lines, with a white edge to read them over any drawing. */
export const speed = (paths, color = INK) => {
  const lines = paths.map((d) => `<path d="${d}"/>`).join('');
  return `<g class="an-cinetica" fill="none" stroke="#fff" stroke-width="6">${lines}</g><g class="an-cinetica" fill="none" stroke="${color}" stroke-width="2.6">${lines}</g>`;
};

const letter = (text, size) =>
  `<text ${FONT} font-size="${size}" text-anchor="middle" stroke-width="7" paint-order="stroke" fill="${INK}" stroke="#fff">${text}</text>`;

const RAGE = 'M0 0m-2 0a2 2 0 1 1 5 2a8 8 0 1 1 -12 -8a14 14 0 1 1 6 22';
const BULB = 'M-15 -26L-23 -32M15 -26L23 -32M0 -34V-44M-21 -10H-31M21 -10H31';
const NOTE = 'M-10 14V-20L16 -26V8';

/** Visual metaphors: what a character feels, drawn over the head. */
export const SYMBOLS = Object.freeze({
  bombilla: `<path d="${BULB}" stroke="#fff" stroke-width="7"/><path d="${BULB}"/><path d="M-7 10C-7 2 -15 -2 -15 -12a15 15 0 0 1 30 0C15 -2 7 2 7 10z" fill="#fff"/><path d="M-7 11h14v5h-14zM-4 17h8v4h-8z" fill="${INK}"/><path d="M-5 9l-2 -13 7 5 7 -5 -2 13" fill="none" stroke-width="2"/>`,
  duda: letter('?', 46),
  alerta: letter('!', 50),
  gotas: `<path d="M0 -22q13 17 0 23q-13 -6 0 -23zM24 -8q10 13 0 18q-10 -5 0 -18zM-20 0q8 10 0 14q-8 -4 0 -14z" fill="#fff"/>`,
  estrella: `<path d="M0 -26L7 -8 26 -7 11 5 16 24 0 13 -16 24 -11 5 -26 -7 -7 -8z" fill="#fff"/>`,
  nube: `<path d="M-24 6q-9 -14 6 -18q5 -15 20 -9q17 -5 20 11q13 6 4 16z" fill="${INK}" stroke="#fff"/><path d="M-12 16l-5 12M2 16l-5 12M16 16l-5 12" stroke="#fff"/>`,
  rabia: `<path d="${RAGE}" fill="none" stroke="#fff" stroke-width="8"/><path d="${RAGE}" fill="none"/>`,
  nota: `<path d="${NOTE}" fill="none" stroke="#fff" stroke-width="9"/><path d="${NOTE}" fill="none" stroke-width="4"/><ellipse cx="-15" cy="15" rx="8" ry="6" fill="#fff"/><ellipse cx="11" cy="9" rx="8" ry="6" fill="#fff"/>`,
});

export const symbol = (name, x, y, scale = 1) =>
  `<g transform="translate(${x} ${y})scale(${scale})"><g class="an-signo" stroke="${INK}" stroke-width="2.6">${SYMBOLS[name]}</g></g>`;

/** The pan de Pascua, icon of the comic. */
export const BREAD = `<path d="M-26 4a26 22 0 0 1 52 0v8a26 9 0 0 1 -52 0z" fill="${GRAY}" stroke="${INK}" stroke-width="3"/><path d="M-25 2C-22 -26 22 -26 25 2C20 10 14 -1 8 6C2 12 -4 0 -10 6C-16 11 -20 4 -25 2z" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><circle cx="-12" cy="-6" r="3"/><circle cx="2" cy="-11" r="3"/><circle cx="13" cy="-4" r="3"/><circle cx="-15" cy="13" r="2.5"/><circle cx="1" cy="15" r="2.5"/><circle cx="16" cy="12" r="2.5"/></g>`;

const LIGHTS = [
  [24, 22],
  [70, 30],
  [116, 27],
  [164, 18],
  [212, 24],
  [258, 30],
  [304, 26],
  [344, 18],
];

/** Christmas lights across the top of a panel. */
export const garland = () =>
  `<path d="M0 12Q80 40 160 18T360 14" fill="none" stroke="#fff" stroke-width="2.5"/>${LIGHTS.map(
    ([x, y], i) =>
      `<g class="luz" data-r="${(i % 3) * 0.5}s"><path d="M${x - 3} ${y}h6v4h-6z" fill="#8a8a8a" stroke="#fff"/><path d="M${x} ${y + 18}q-8 -6 -5 -14h10q3 8 -5 14z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`,
  ).join('')}`;
