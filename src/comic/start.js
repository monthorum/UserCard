import { ComicGame } from './ComicGame.js';

/** The address blog/<post>/#juego opens the comic directly. */
export const COMIC_HASH = '#juego';

/** Starts the comic the first time its view opens: until then, none of its images is downloaded. */
export function startComic(doc, win) {
  const root = doc.querySelector('[data-comic]');
  const button = doc.querySelector('[data-vista-boton="juego"]');
  if (!root || !button) return null;
  const game = new ComicGame(root, win);
  button.addEventListener('click', () => game.start(), { once: true });
  if (win.location.hash === COMIC_HASH) button.click();
  return game;
}
