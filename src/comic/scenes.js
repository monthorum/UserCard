// Spec 22: the drawings of the comic, one function per kind of panel. They place the illustrations (webp
// files of the post's folder), split in layers so each panel moves on its own.
import { BREAD, GRAY, HEIGHT, INK, SYMBOLS, blizzard, flares, garland, rays, snowfall, sound, speed, svg, symbol, waves } from './ink.js';

/** Size of each illustration, to fit it in any frame without distorting it. */
const SIZES = Object.freeze({
  radio: [790, 430],
  avion: [808, 430],
  golpe: [788, 418],
  grieta: [808, 422],
  adentro: [722, 388],
  afuera: [729, 388],
  mazo: [722, 384],
  peso: [728, 380],
  calma: [772, 406],
  viento: [777, 404],
  sensores: [772, 400],
  oido: [776, 394],
  portada: [1200, 669],
});

const photo = (name, x, y, w, h) => `<image href="${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const face = (name) => photo(`cara-${name}`, 0, 0, 790, 430);
const planeLayer = () => `<g class="an-vuelo">${photo('avion-capa', 44, 96, 700, 222)}</g>`;

/** The illustrations with a layer that moves apart from the background. */
const LAYERS = Object.freeze({
  avion: () => photo('avion-fondo', 0, 0, 808, 430) + planeLayer(),
  golpe: () => `${photo('golpe-fondo', 0, 0, 788, 418)}<g class="an-pesa">${photo('golpe-capa', 525, -70, 110, 350)}</g>`,
  viento: () => `${photo('viento-fondo', 0, 0, 777, 404)}<g class="an-bandera">${photo('viento-capa', 236, 4, 304, 306)}</g>`,
  calma: () => `${photo('calma-fondo', 0, 0, 772, 406)}<g class="an-brisa">${photo('calma-capa', 228, 74, 154, 146)}</g>`,
});

/** An illustration that covers a frame: zoom gets closer, fx and fy choose which part shows. */
function frame(name, width, height, { zoom = 1, fx = 0.5, fy = 0.5, mood } = {}) {
  const [w, h] = SIZES[name];
  const scale = Math.max(width / w, height / h) * zoom;
  const at = [(width - w * scale) * fx, (height - h * scale) * fy].map((v) => +v.toFixed(2));
  const drawing = mood ? face(mood) : (LAYERS[name]?.() ?? photo(name, 0, 0, w, h));
  return `<g transform="translate(${at.join(' ')})scale(${+scale.toFixed(4)})">${drawing}</g>`;
}

const shot = (name, move, over = '', options) => `<g class="cam ${move}">${frame(name, 360, 190, options)}</g>${over}`;
const ZOOM = HEIGHT / 190;
/** Fills a taller panel with a drawing made for 190 units. */
const closer = (body, dx = 180 - 180 * ZOOM) => `<g transform="translate(${dx} 0)scale(${ZOOM})">${body}</g>`;
/** A sound inside a drawing that will be enlarged by closer(). */
const inner = (x, y, text, size, angle) => sound(+(33 + x * 0.8).toFixed(1), y, text, size * 0.9, angle);

const GUST = ['M262 44Q290 34 326 46', 'M268 62Q300 54 340 68', 'M262 84Q292 80 322 92'];

const OPTIONS = Object.freeze({
  H: () =>
    shot('golpe', 'impacto', waves(262, 162, 4) + inner(16, 56, '¡TOC!', 50)) +
    speed(['M250 40V74', 'M262 28V80', 'M278 28V80', 'M290 40V74']),
  X: () => shot('grieta', 'asoma', blizzard(16, 9) + sound(176, 176, 'CRAC...', 32, -4)) + symbol('alerta', 74, 50, 0.9),
  D: () =>
    shot('adentro', 'acerca', `<rect class="an-luz" width="360" height="190" fill="#fff"/>${inner(232, 176, '18 °C', 40, -4)}`) +
    speed(['M150 40q7 -8 0 -16t0 -16', 'M176 36q7 -8 0 -16t0 -16', 'M202 40q7 -8 0 -16t0 -16']),
  A: () =>
    shot('afuera', 'tiembla', blizzard(26, 21) + inner(18, 170, '-38 °C', 42, -6)) +
    speed(['M150 62l-9 9 9 9 -9 9', 'M322 66l9 9 -9 9 9 9']),
  P: () => shot('peso', 'impacto', inner(20, 172, '50 cm', 36, -3), { fx: 1 }) + rays(172, 72, 62, 86, 14, INK),
  M: () =>
    shot('mazo', 'sube', blizzard(18, 33) + inner(246, 176, '¡UFF!', 42, -6)) +
    speed(['M176 20Q216 40 222 88', 'M190 8Q236 34 242 92', 'M206 2Q254 30 262 84']) +
    symbol('gotas', 252, 104, 0.8),
  C: () => shot('calma', 'acerca', snowfall(44) + inner(222, 64, '... shhh', 34, 0)),
  F: () => shot('viento', 'tiembla', blizzard(34, 45) + inner(16, 54, '¡FFFUUU!', 38, -4)) + speed(GUST),
  S: () =>
    shot(
      'sensores',
      'acerca',
      `<g fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="7 7">${[0, 1, 2]
        .map((i) => `<circle class="an-onda" data-r="${(i * 0.3).toFixed(1)}s" cx="229" cy="62" r="${26 + i * 13}"/>`)
        .join('')}</g>${inner(14, 34, 'TOC / NADA', 28, -3)}`,
    ),
  N: () =>
    shot(
      'oido',
      'acerca',
      `<path class="an-traza" d="M250 66H288l6 -20 8 38 7 -28 5 10H338" fill="none" stroke="${INK}" stroke-width="4"/>${inner(230, 30, '¿TOC?', 30)}`,
    ) + symbol('duda', 206, 52, 0.8),
});

/** The drawing of an option of a decision, by its code. */
export const optionScene = (code) => svg(HEIGHT, closer(OPTIONS[code](), code === 'X' ? 0 : undefined));

const icicle = (cls, x, box) =>
  `<g class="${cls}"><svg x="${x}" y="38" width="13" height="36" viewBox="${box}"><image href="carambano.webp" width="13" height="72" preserveAspectRatio="none"/></svg></g>`;
const orbit = [0, 1, 2, 3]
  .map(
    (i) => `<g class="orbita" data-r="${-i * 0.5}s"><g transform="scale(.4)" stroke="${INK}" stroke-width="5">${SYMBOLS.estrella}</g></g>`,
  )
  .join('');

/** Clintongs thinks, an icicle falls on his head and he gets the idea: three faces, one after the other. */
const idea = () => `<rect width="360" height="190" fill="#fff"/><g class="an-golpazo"><g transform="translate(24 60)scale(.46)">
<g class="an-cara1">${face('piensa')}</g><g class="an-cara2">${face('golpe')}</g><g class="an-cara3">${face('idea')}</g>
<g class="an-chichon"><path d="M184 14Q182 -46 210 -48Q240 -46 236 14z" fill="#e0e0e0" stroke="${INK}" stroke-width="6"/><path d="M194 -14q14 -8 30 2" fill="none" stroke="${INK}" stroke-width="4"/></g></g></g>
<rect width="360" height="7" fill="${INK}"/>${photo('techo', 18, 2, 180, 57)}<g transform="translate(360 0)scale(-1 1)">${photo('techo', 6, 2, 180, 57)}</g>
<g class="an-caida"><image href="carambano.webp" x="113" y="-22" width="13" height="72" preserveAspectRatio="none"/></g>
${icicle('an-roto1', 96, '0 0 13 36')}${icicle('an-roto2', 130, '0 36 13 36')}
<g class="an-fase1">${sound(196, 92, 'MMMM...', 34, -4)}</g><g class="an-fase2">${orbit}${sound(182, 78, '¡POC!', 58, -9)}</g>
<g class="an-fase3">${rays(268, 72, 44, 58, 14, INK)}${symbol('bombilla', 268, 78, 1.1)}</g>`;

const signal = [0, 1, 2]
  .map(
    (i) =>
      `<path class="an-onda" data-r="${i * 0.25}s" d="M${336 - i * 2} ${28 - i * 7}q${10 + i * 5} ${8 + i * 4} ${2 + i} ${20 + i * 9}"/>`,
  )
  .join('');
const CROSS = '<path d="M178 178l26 26M204 178l-26 26"/>';

/** The panels before the first decision: [text alternative, drawing]. */
const PROLOGUE_SCENES = Object.freeze({
  pan: [
    'Primer plano: Wilssoons piensa, con unos audífonos en la mano',
    () =>
      closer(
        `<g class="cam acerca">${frame('oido', 360, 190, { zoom: 1.75, fx: 0.04, fy: 0.3 })}</g>${symbol('duda', 290, 64)}${symbol('duda', 322, 104, 0.6)}`,
      ),
  ],
  tormenta: [
    'Una bandera sacudida por una tormenta',
    () => closer(shot('viento', 'tiembla', blizzard(44, 62) + speed(GUST, '#fff') + inner(14, 172, '¡FFFUUUUU!', 38, -4))),
  ],
  antena: [
    'La antena del módulo A se quiebra y cae a la nieve',
    () =>
      closer(`<g class="cam tiembla">${photo('antena-fondo', 0, 0, 360, 190.3)}</g>${blizzard(40, 63)}
<g class="an-antena">${photo('antena-capa', 60, 13.7, 159.4, 113)}</g>
<g class="an-fase1">${inner(200, 60, 'ÑIIIC...', 34, -6)}</g><g class="an-fase2">${rays(119, 104, 16, 40, 12)}${inner(176, 64, '¡CRAC!', 52, -8)}</g><g class="an-fase3">${inner(216, 64, 'Plop.', 32, 4)}</g>`),
  ],
  radio: [
    'Clintongs, con parka, habla por una radio antigua',
    () =>
      closer(
        shot('radio', 'tiembla', `<g fill="none" stroke="${INK}" stroke-width="3">${signal}</g>${inner(190, 64, '¡CRRRSHH!', 27, -5)}`),
      ),
  ],
  problema: [
    'Clintongs arriba, en la loma, y Wilssoons abajo: no hay forma de comunicarse entre los dos',
    () =>
      `<g class="cam acerca">${frame('portada', 360, HEIGHT)}</g>${blizzard(16, 64)}<path d="M112 156Q190 208 268 200" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 11"/><g class="an-signo"><g stroke="#fff" stroke-width="13">${CROSS}</g><g stroke="${INK}" stroke-width="6">${CROSS}</g></g>${sound(26, 74, 'Clintongs', 21, 0)}${sound(222, 172, 'Wilssoons', 21, 0)}`,
  ],
  idea: ['Clintongs piensa, le cae un carámbano en la cabeza, queda mareado y se le ocurre una idea', () => closer(idea())],
  golpe: ['Plano detalle: una pesa golpea una placa sobre el hielo', () => closer(OPTIONS.H())],
});

export const PROLOGUE_NAMES = Object.freeze(Object.keys(PROLOGUE_SCENES));

export function prologueScene(name) {
  const [label, draw] = PROLOGUE_SCENES[name];
  return svg(HEIGHT, draw(), label);
}

const MOODS = Object.freeze({ ok: 'idea', bad: 'piensa', sad: 'golpe' });
const PLANE_AT = Object.freeze({
  land: 'translate(-14 26)scale(.3)',
  away: 'translate(30 -12)rotate(-14 107 84)scale(.21)',
  drop: 'translate(16 -14)scale(.22)',
});
const PARACHUTE = `<g class="an-caja"><path d="M86 86q26 -30 52 0z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M86 86l19 26M138 86l-19 26" stroke="#fff" stroke-width="2"/><rect x="101" y="112" width="22" height="19" fill="${GRAY}" stroke="#fff" stroke-width="2"/></g>`;

/** Who appears in the ending: the arm of the ending says it. */
function speaker({ arm, face: mood }) {
  if (arm === 'ear') return frame('oido', 178, 168, { fx: 0, zoom: 1.05 });
  if (arm === 'up') return frame('mazo', 178, 168, { zoom: 1.35, fy: 1 });
  return frame('radio', 178, 168, { fx: 0, zoom: 1.05, mood: MOODS[mood] });
}

/** What happened with the plane, on the right side of the ending. */
function outcome({ plane, flares: rows }) {
  if (plane === 'none') return frame('portada', 214, 168, { fx: 1, fy: 1 });
  const ground = plane === 'land' ? 'M0 126Q70 118 214 130V168H0z' : 'M0 140Q70 128 214 142V168H0z';
  const lights = Array.from({ length: rows }, (_, i) => flares(26 + i * 9, 140 + i * 12, 7)).join('');
  return `<rect width="214" height="168" fill="#000"/><g transform="${PLANE_AT[plane]}">${planeLayer()}</g>${plane === 'drop' ? PARACHUTE : ''}<path d="${ground}" fill="#fff"/>${lights}`;
}

/** The four decisions of a path, as small frames under the ending. */
function strip(path) {
  const { key } = path;
  const small = (name, i, options) =>
    `<svg x="${i * 91}" y="172" width="87" height="58" viewBox="0 0 87 58"><g class="cam acerca">${frame(name, 87, 58, options)}</g></svg>`;
  return [
    small(key[0] === 'D' ? 'adentro' : 'afuera', 0),
    small(key[1] === 'P' ? 'peso' : 'mazo', 1),
    small(key[2] === 'C' ? 'calma' : 'viento', 2, { fx: 0.4 }),
    small(key[3] === 'S' ? 'sensores' : 'oido', 3, { fx: key[3] === 'S' ? 1 : 0 }),
  ].join('');
}

const soundSize = (text) => (text.length > 12 ? 25 : text.length > 8 ? 31 : 42);

/** The big panel of an ending. */
export function endingScene(path, ending) {
  const label = `Viñeta del final: ${ending.title}`;
  if (path.walks)
    return svg(
      230,
      `<g class="cam asoma">${frame('grieta', 360, 230, { fx: 0 })}</g>${blizzard(24, 77)}${sound(150, 212, ending.sound, soundSize(ending.sound), -4)}${symbol(ending.mark, 112, 96, 0.95)}`,
      label,
    );
  const seed = path.number * 17 + 3;
  const clip = `corte-${path.key}`;
  return svg(
    230,
    `<clipPath id="${clip}"><path d="M0 0H178L143 168H0z"/></clipPath><svg x="146" width="214" height="168" viewBox="0 0 214 168">${outcome(ending)}${path.windy ? blizzard(20, seed) : snowfall(seed)}</svg>
<g clip-path="url(#${clip})"><g class="cam ${path.windy ? 'tiembla' : 'acerca'}"><svg width="178" height="168" viewBox="0 0 178 168">${speaker(ending)}</svg></g></g><path d="M180 -4L144 172" stroke="#fff" stroke-width="5"/>
<rect y="168" width="360" height="62" fill="#fff"/>${strip(path)}${sound(14, 158, ending.sound, soundSize(ending.sound), -4)}${symbol(ending.mark, 160, 106, 0.95)}`,
    label,
  );
}

const STRINGS = [
  [78, 62],
  [104, 58],
  [150, 56],
  [196, 58],
  [222, 62],
];
const foot = (x) => `<path d="M${x + 8} 200L${x - 14} 212 ${x - 5} 211 ${x - 6} 219 ${x + 4} 213 ${x + 11} 218 ${x + 18} 206z"/>`;

/** The extra panels inside a conversation, by path. */
const EXTRAS = Object.freeze({
  APCN: () =>
    svg(
      234,
      `<rect width="360" height="234" fill="${INK}"/>${blizzard(18, 77)}<g class="an-lejos">${photo('avion-capa', 232, 22, 112, 35.5)}</g>
<path d="M-5 206Q90 194 180 202T365 196V240H-5z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M214 198L228 209 219 216 240 224 232 240H256L252 224 268 217 246 208 252 199z" fill="${INK}"/>
<g class="an-mece"><g stroke="#fff" stroke-width="1.6" fill="none">${STRINGS.map(([x, y]) => `<path d="M${x} ${y}L150 112"/>`).join('')}</g>
<path d="M76 64Q78 8 150 6Q222 8 224 64Q210 54 197 60Q174 50 150 58Q126 50 103 60Q90 54 76 64z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M103 60Q108 22 150 6Q192 22 197 60M150 58V6" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M84 46q3 -14 14 -24M112 50q2 -12 9 -20M206 26q9 9 11 20" fill="none" stroke="${INK}" stroke-width="1.6"/>
<path d="M117 128q-13 1 -13 9q3 8 14 3l5 -5z" fill="#2b2b2b" stroke="#fff" stroke-width="1.6"/>${photo('piloto', 112, 95, 65.5, 120)}</g>
<g class="an-grito">${sound(186, 122, '¡@#^×&amp;÷%#!', 27, -7)}${sound(196, 164, '¡AAAAAH!', 36, -7)}</g>`,
      'El piloto salta en paracaídas, gritando, mientras su avión se aleja sin nadie',
    ),
  AMFN: () =>
    svg(
      234,
      `<rect width="360" height="234" fill="${INK}"/>${blizzard(16, 81, 80)}<path d="M-5 66Q80 48 180 58T365 50V240H-5z" fill="#fff"/>
<ellipse cx="196" cy="214" rx="66" ry="7" fill="#d6d6d6"/><g class="an-picotea">${photo('pinguino', 120, 64, 146, 145.5)}<g fill="#bdbdbd" stroke="${INK}" stroke-width="3">${foot(164)}${foot(192)}</g></g>
<g class="an-mastica"><g transform="translate(134 101)rotate(-10)scale(.95)">${BREAD}</g></g>
<g class="an-migas" fill="${INK}"><circle cx="118" cy="136" r="2.6"/><circle cx="130" cy="150" r="2"/><circle cx="146" cy="142" r="2.4"/><circle cx="110" cy="154" r="1.8"/><circle cx="140" cy="160" r="1.8"/></g>
<g class="an-grito">${sound(14, 50, '¡ÑAM, ÑAM!', 38, -5)}</g>`,
      'Un pingüino de pie en la nieve se come el pan de Pascua',
    ),
});

export const EXTRA_KEYS = Object.freeze(Object.keys(EXTRAS));
export const extraScene = (key) => EXTRAS[key]();

const CLOSING_SCENES = Object.freeze({
  land: [
    'El avión lleva a Clintongs y a Wilssoons a casa',
    () =>
      closer(
        shot(
          'avion',
          'acerca',
          speed(['M34 74H72', 'M30 92H60', 'M38 110H66'], '#fff') +
            blizzard(14, 9) +
            inner(20, 176, 'RRRONQUIDO...', 30) +
            symbol('estrella', 286, 50, 0.9),
        ),
      ),
  ],
  stay: [
    'Los dos módulos en la nieve, adornados con luces de Navidad',
    () =>
      `<g class="cam acerca">${frame('portada', 360, HEIGHT)}</g>${blizzard(16, 65)}${garland()}${sound(132, 92, 'Noche de paaan...', 27, -4)}`,
  ],
});

/** The Christmas panel: kind is land or stay. */
export function closingScene(kind) {
  const [label, draw] = CLOSING_SCENES[kind];
  return svg(HEIGHT, draw(), label);
}

const PLOPS = Object.freeze({
  land: {
    label: 'Dentro del avión, Clintongs, Wilssoons y el piloto se caen de espaldas, con las botas en el aire y la radio volando',
    name: 'avion',
    radio: [134.3, 10.4, 56.4, 42],
    text: [18, 224],
    height: 234,
  },
  stay: {
    label: 'Clintongs, Wilssoons y un pingüino se caen de espaldas en la nieve, con las botas en el aire y la radio volando',
    name: 'nieve',
    radio: [140.4, 24.7, 55.6, 57.7],
    text: [104, 260],
    height: 276,
  },
});

/** The last panel: everybody falls backwards. */
export function plopScene(kind) {
  const { label, name, radio, text, height } = PLOPS[kind];
  return svg(
    height,
    `<rect width="360" height="276" fill="#fff"/><g class="an-vaiven">${photo(`plop-${name}`, 0, 0, 360, 234.6)}<g class="an-vuela">${photo(`plop-${name}-radio`, ...radio)}</g></g><g class="an-golpeletra">${sound(...text, '¡PLOP!', 50, -6)}</g>`,
    label,
  );
}

const COVER_LIGHTS = [
  [70, 34],
  [190, 52],
  [310, 40],
  [430, 20],
  [560, 42],
  [690, 54],
  [820, 38],
  [940, 24],
  [1060, 48],
  [1160, 38],
];

/** The title page. */
export function coverScene() {
  const lights = COVER_LIGHTS.map(
    ([x, y], i) =>
      `<g class="luz" data-r="${(i % 3) * 0.5}s"><path d="M${x - 7} ${y}h14v10h-14z" fill="#8a8a8a" stroke="#fff" stroke-width="3"/><path d="M${x} ${y + 42}q-17 -14 -10 -32h20q7 18 -10 32z" fill="#fff" stroke="${INK}" stroke-width="4"/></g>`,
  ).join('');
  return `<svg viewBox="0 0 1200 669" role="img" aria-label="Un módulo sobre la loma, con la antena quebrada, y otro al pie de un glaciar con grietas. La luna es un pan de Pascua">
${photo('portada', 0, 0, 1200, 669)}<g transform="scale(3.3334 3.52)">${blizzard(30, 11)}</g>
<path d="M0 18Q190 76 400 18T800 34T1200 26" fill="none" stroke="#fff" stroke-width="5"/>${lights}
<g transform="translate(250 276) rotate(-8)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-34 0Q-14 -62 30 -58Q54 -48 52 -22Q34 -36 22 -30Q30 -14 34 0z" fill="#8f8f8f"/><rect x="-42" y="-8" width="84" height="20" rx="10" fill="#fff"/><circle cx="54" cy="-16" r="13" fill="#fff"/></g>
<g transform="translate(176 132)"><circle r="84" fill="#000"/><g class="pan-luna"><g transform="scale(2.7)">${BREAD}</g></g></g>
<path class="ruta" d="M330 470Q560 640 925 590" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-dasharray="4 26"/><circle class="golpe" r="17" fill="#fff" stroke="${INK}" stroke-width="6"/><circle class="eco" cx="960" cy="560" r="62" fill="none" stroke="#fff" stroke-width="8"/>
<g font-family="Inter,system-ui,sans-serif" font-weight="900" font-style="italic" fill="${INK}" stroke="#fff" stroke-width="16" stroke-linejoin="round" paint-order="stroke"><g class="toc"><text x="356" y="186" font-size="92" transform="rotate(-4 356 186)">¿Y EL PAN</text><text x="352" y="318" font-size="122" transform="rotate(-4 352 318)">DE PASCUA?</text></g><text x="172" y="330" font-size="52">A</text><text x="1010" y="640" font-size="52">B</text></g></svg>`;
}
