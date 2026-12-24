// Spec 22: the two cards of a decision. On a phone they slide sideways, one at a time; the tabs above say which
// one is in front and take the reader to the other. On a wide screen both are visible and nothing slides.
export class Cards {
  #root;
  #still;

  /** @param {HTMLElement} root the section of the comic  @param {boolean} still without movement */
  constructor(root, still) {
    this.#root = root;
    this.#still = still;
    // A scroll does not bubble, so it is heard on the way down.
    root.addEventListener('scroll', ({ target }) => target.matches('.cartas') && this.#mark(this.#front(target)), {
      capture: true,
      passive: true,
    });
  }

  /** Brings a card to the front. */
  show(order) {
    const deck = this.#root.querySelector('.cartas');
    const [first] = deck.children;
    deck.scrollTo({ left: deck.children[order].offsetLeft - first.offsetLeft, behavior: this.#still ? 'auto' : 'smooth' });
    this.#mark(order);
  }

  #front({ scrollLeft, scrollWidth, clientWidth }) {
    return scrollLeft > (scrollWidth - clientWidth) / 2 ? 1 : 0;
  }

  #mark(order) {
    this.#root.querySelectorAll('[data-action="show"]').forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === order)));
  }
}
