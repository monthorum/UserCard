// Spec 22: the two cards of a decision. On a phone they slide sideways, one at a time; the two buttons
// below bring a card to the front and, once it is there, choose it. On a wide screen both cards are visible, nothing
// slides and each card has its own button.

/** What the button of a card says: the one in front is chosen, the other one is looked at. */
export const tabLabel = (name, front) => `${front ? 'Elegir' : 'Ver'}: ${name.toLowerCase()}`;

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

  /** Brings a card to the front. If it is already there, returns it: the reader is choosing it. */
  show(order) {
    const deck = this.#root.querySelector('.cartas');
    if (order === this.#front(deck)) return deck.children[order];
    const [first] = deck.children;
    deck.scrollTo({ left: deck.children[order].offsetLeft - first.offsetLeft, behavior: this.#still ? 'auto' : 'smooth' });
    return null;
  }

  #front({ scrollLeft, scrollWidth, clientWidth }) {
    return scrollLeft > (scrollWidth - clientWidth) / 2 ? 1 : 0;
  }

  #mark(order) {
    this.#root.querySelectorAll('[data-action="show"]').forEach((tab, i) => {
      tab.setAttribute('aria-current', String(i === order));
      tab.textContent = tabLabel(tab.dataset.name, i === order);
    });
  }
}
