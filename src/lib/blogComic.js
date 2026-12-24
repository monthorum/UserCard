// Spec 22: the third view of a post, "Juego". At build time it checks the script of the comic and writes a
// table with its 17 results; blog/comic.js replaces it with the comic when the reader opens the view.
import { checkStory } from '../comic/checkStory.js';
import { KEYS, Path } from '../comic/Path.js';
import { EXTRA_KEYS, PROLOGUE_NAMES } from '../comic/scenes.js';
import { SYMBOLS } from '../comic/ink.js';
import { CLOSINGS, DECISIONS, ENDINGS, PROLOGUE } from '../comic/story.js';

/** The value of `juego` in the frontmatter of the post that has the comic. */
export const COMIC_ID = 'pan-de-pascua';

const STORY = { endings: ENDINGS, decisions: DECISIONS, closings: CLOSINGS, prologue: PROLOGUE };
const DRAWN = { scenes: PROLOGUE_NAMES, extras: EXTRA_KEYS, symbols: Object.keys(SYMBOLS) };

/** The errors of a post's `juego` field and of the script of the comic, in Spanish. */
export function validateComic(meta, file, story = STORY) {
  if (meta.juego === undefined) return [];
  if (meta.juego !== COMIC_ID) return [`${file}: "juego" solo admite "${COMIC_ID}"`];
  if (meta.visual === undefined) return [`${file}: "juego" necesita también "visual"`];
  return checkStory(story, DRAWN);
}

/** Every text of the comic, for the banned words of the blog. */
export const comicText = () => JSON.stringify(STORY);

const choices = (path) =>
  path.walks
    ? 'Bajar caminando'
    : [...path.key].map((code, i) => DECISIONS[i + 1].options.find((option) => option.code === code).name).join(', ');

const row = (key) => {
  const path = new Path(key);
  const { title, proves, lesson } = ENDINGS[key];
  return `<tr><td>${path.number}</td><td>${choices(path)}</td><td>${title}</td><td>${path.walks ? path.score : `${path.score}, azar ${path.chanceText}`}</td><td>${proves}</td><td>${lesson}</td></tr>`;
};

/** The view as it is served: all the endings in a table, readable without JavaScript. */
export const comicView =
  () => `<section class="vista vista-juego" aria-label="Vista juego, ${KEYS.length} finales" data-testid="vista-juego">
<div class="juego" data-comic><h2>Los ${KEYS.length} finales del juego</h2>
<div class="tabla-finales" tabindex="0"><table><caption>El cómic necesita JavaScript. Esta tabla resume todos sus caminos: la historia, los personajes y las lecturas son inventados.</caption>
<thead><tr><th>N.º</th><th>Decisiones</th><th>Final</th><th>Lectura</th><th>Qué puedes asegurar</th><th>En tus pruebas</th></tr></thead>
<tbody>${KEYS.map(row).join('\n')}</tbody></table></div></div>
</section>`;
