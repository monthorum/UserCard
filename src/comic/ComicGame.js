// Spec 22: the comic on the page. It keeps the reader's choices in memory (nothing is stored or sent), and
// draws the next part after each one. Every button says what it does in data-action.
import { Cards } from './Cards.js';
import { Motion } from './Motion.js';
import { KEYS, Path } from './Path.js';
import { cellText, closing, compare, decision, endingPage, matrix, shell, startButton, trail } from './markup.js';

export class ComicGame {
  #root;
  #motion;
  #cards;
  #choices = [];
  #seen = new Set();
  #picked = null;
  #actions = Object.freeze({
    pause: (button) => this.#pause(button),
    begin: () => this.#ask(),
    choose: (card) => this.#choose(card),
    show: ({ dataset }) => this.#show(Number(dataset.order)),
    undo: () => this.#undo(),
    pick: ({ dataset }) => this.#pick(Number(dataset.index)),
    guess: ({ dataset }) => this.#guess(dataset.guess),
    read: ({ dataset }) => this.#read(dataset.key),
    again: () => this.#restart(),
    all: () => this.#showAll(),
  });

  /** @param {HTMLElement} root the section of the comic  @param {Window} win */
  constructor(root, win) {
    this.#root = root;
    this.#motion = new Motion(root, win);
    this.#cards = new Cards(root, this.#motion.still);
  }

  /** Replaces the table that works without JavaScript with the comic. */
  start() {
    this.#root.innerHTML = shell();
    this.#place('story').innerHTML = startButton();
    this.#root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (button) this.#actions[button.dataset.action](button);
    });
    this.#motion.refresh();
  }

  get #path() {
    return Path.from(this.#choices);
  }

  #place(name) {
    return this.#root.querySelector(`[data-place="${name}"]`);
  }

  #pause(button) {
    const paused = this.#root.classList.toggle('quieta');
    button.textContent = paused ? 'Reanudar' : 'Pausar';
    button.setAttribute('aria-pressed', String(paused));
  }

  #show(order) {
    const chosen = this.#cards.show(order);
    if (chosen) this.#choose(chosen);
  }

  /** The chosen card leaves and its place is for the next decision. */
  #choose(card) {
    this.#motion.leave(card, () => {
      this.#choices = [...this.#choices, card.dataset.code];
      if (!this.#path) return this.#ask();
      this.#seen.add(this.#path.key);
      this.#finish();
    });
  }

  #undo() {
    this.#choices = this.#choices.slice(0, -1);
    this.#ask();
  }

  #restart() {
    this.#choices = [];
    this.#motion.forget();
    this.#ask();
  }

  #ask() {
    this.#place('story').innerHTML = decision(this.#choices);
    for (const name of ['ending', 'matrix', 'closing']) this.#place(name).innerHTML = '';
    this.#motion.refresh();
    this.#motion.goTo(this.#root.querySelector('[data-question]'));
  }

  #finish() {
    const path = this.#path;
    this.#picked = null;
    this.#place('story').innerHTML = trail(this.#choices, false);
    this.#place('ending').innerHTML = endingPage(path);
    this.#place('closing').innerHTML = closing(path);
    this.#drawCompare();
    this.#drawMatrix();
    this.#motion.goTo(this.#root.querySelector('.fin'));
  }

  #drawCompare(guess) {
    this.#place('compare').innerHTML = compare(this.#path, this.#picked, guess);
    this.#motion.refresh();
  }

  #drawMatrix() {
    this.#place('matrix').innerHTML = matrix(this.#path, this.#seen);
    this.#motion.refresh();
  }

  #pick(index) {
    this.#picked = index;
    this.#drawCompare();
    this.#root.querySelector(`[data-action="pick"][data-index="${index}"]`).focus({ preventScroll: true });
  }

  #guess(guess) {
    this.#seen.add(this.#path.neighbor(this.#picked).key);
    this.#drawCompare(guess);
    this.#drawMatrix();
    this.#motion.goTo(this.#root.querySelector('.diferencia'));
  }

  #read(key) {
    this.#place('read').innerHTML = cellText(key);
    this.#motion.refresh();
  }

  #showAll() {
    this.#seen = new Set(KEYS);
    this.#drawMatrix();
    this.#root.querySelector('[data-action="again"]').focus({ preventScroll: true });
  }
}
