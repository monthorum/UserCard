// Spec 22: what moves in the comic. The styles do the animation; this class applies the delays, stops what is
// off the screen and brings each panel in once, when it is reached. With reduced motion, panels are just there.
const STEP = 260;
const LEAVE = 340;

export class Motion {
  #root;
  #win;
  #still;
  #seen = new Set();
  #entries = 0;
  #screen;
  #entrance;

  constructor(root, win) {
    this.#root = root;
    this.#win = win;
    this.#still = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.#screen = new win.IntersectionObserver((list) =>
      list.forEach((entry) => entry.target.classList.toggle('fuera', !entry.isIntersecting)),
    );
    this.#entrance = new win.IntersectionObserver(
      (list) => list.filter((entry) => entry.isIntersecting).forEach((entry, i) => this.#enter(entry.target, i)),
      { threshold: 0.2 },
    );
  }

  /** Whether the reader asked for no movement. */
  get still() {
    return this.#still;
  }

  /** Prepares what was just drawn. Call it after every change of the page. */
  refresh() {
    for (const el of this.#root.querySelectorAll('[data-r]')) el.style.setProperty('animation-delay', el.dataset.r);
    for (const el of this.#root.querySelectorAll('svg')) this.#screen.observe(el);
    if (this.#still) return;
    for (const panel of this.#root.querySelectorAll('.panel:not(.op):not([data-lista])')) {
      panel.dataset.lista = '';
      if (this.#seen.has(this.#name(panel))) continue;
      panel.classList.add('espera');
      this.#entrance.observe(panel);
    }
  }

  /** Forgets the panels already shown, to play their entrance again. */
  forget() {
    this.#seen.clear();
  }

  /** Scrolls to a part of the page and moves the focus to its title, so a screen reader starts reading from it. */
  goTo(el) {
    el.scrollIntoView({ behavior: this.#still ? 'auto' : 'smooth', block: 'start' });
    el.querySelector('[tabindex]').focus({ preventScroll: true });
  }

  /** Takes the chosen card off the table and then calls `next`. A second tap meanwhile does nothing. */
  leave(card, next) {
    if (this.#still) return next();
    const question = card.closest('[data-question]');
    for (const button of question.querySelectorAll('button')) button.disabled = true;
    card.classList.add('elegida');
    question.classList.add('sale');
    this.#win.setTimeout(next, LEAVE);
  }

  #name(panel) {
    return panel.textContent.trim().slice(0, 60);
  }

  #enter(panel, order) {
    this.#entrance.unobserve(panel);
    this.#seen.add(this.#name(panel));
    this.#win.setTimeout(() => {
      panel.classList.remove('espera');
      panel.classList.add('entra', this.#entries++ % 2 ? 'desde-derecha' : 'desde-izquierda');
    }, order * STEP);
  }
}
