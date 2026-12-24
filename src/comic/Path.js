// Spec 22: the rules of the comic, without any page or drawing. A path is what the reader decided; from it
// come the signals that were heard and how likely it is to get them by luck.

/** The message Clintongs sends: 1 is ten knocks, 0 is silence. */
export const SENT = '10011010';
/** Below this chance (in %) the game says the reading was not luck. */
export const LUCK_LIMIT = 5;
export const WALK = 'X';

/** What is heard with each way of knocking (P weight, M mallet) and each wind (C calm, F strong). */
const READINGS = Object.freeze({ PC: SENT, PF: '10110010', MC: '10001110', MF: '10100110' });
const CODES = Object.freeze(['DA', 'PM', 'CF', 'SN'].map((pair) => Object.freeze([...pair])));

const ones = (message) => message.replaceAll('0', '').length;
/** The possible messages: eight signals, always four 1s and four 0s. */
export const MESSAGES = Object.freeze(Array.from({ length: 256 }, (_, i) => i.toString(2).padStart(8, '0')).filter((m) => ones(m) === 4));

/** How many signals of `reading` match `message`, position by position. */
export const matches = (message, reading) => [...reading].filter((signal, i) => signal === message[i]).length;

/** The 17 paths: every combination of four decisions, and walking down. */
export const KEYS = Object.freeze([...CODES.reduce((keys, pair) => keys.flatMap((key) => pair.map((code) => key + code)), ['']), WALK]);

export class Path {
  #key;

  /** @param {string} key one of KEYS */
  constructor(key) {
    if (!KEYS.includes(key)) throw new Error(`El camino "${key}" no existe`);
    this.#key = key;
  }

  /** The path of a list of choices (['H', 'D', …]), or null while there are decisions left. */
  static from(choices) {
    if (choices[0] === WALK) return new Path(WALK);
    return choices.length === CODES.length + 1 ? new Path(choices.slice(1).join('')) : null;
  }

  get key() {
    return this.#key;
  }

  /** From 1 to 17. */
  get number() {
    return KEYS.indexOf(this.#key) + 1;
  }

  get walks() {
    return this.#key === WALK;
  }

  get outdoors() {
    return this.#key[0] === 'A';
  }

  get windy() {
    return this.#key[2] === 'F';
  }

  /** The signals that were recorded: only four if the battery froze outside. */
  get reading() {
    if (this.walks) return '';
    return READINGS[this.#key.slice(1, 3)].slice(0, this.outdoors ? 4 : 8);
  }

  get hits() {
    return matches(SENT, this.reading);
  }

  /** The % of the possible messages that would match this reading as well as the real one, or better. */
  get chance() {
    if (this.walks) return 100;
    return (MESSAGES.filter((m) => matches(m, this.reading) >= this.hits).length / MESSAGES.length) * 100;
  }

  get trusted() {
    return this.chance < LUCK_LIMIT;
  }

  get score() {
    return this.walks ? 'Sin mensaje' : `${this.hits} de ${this.reading.length}`;
  }

  get chanceText() {
    return `${this.chance.toLocaleString('es-CL', { maximumFractionDigits: 1 })} %`;
  }

  /** The path that changes only decision `index` (0 is the route). A walk has no neighbours. */
  neighbor(index) {
    if (this.walks) return null;
    if (index === 0) return new Path(WALK);
    const code = this.#key[index - 1];
    const other = CODES[index - 1].find((c) => c !== code);
    return new Path(this.#key.slice(0, index - 1) + other + this.#key.slice(index));
  }

  /** 'más', 'igual' or 'menos': how much the reading of `other` can be trusted, compared with this one. */
  compare(other) {
    if (other.chance === this.chance) return 'igual';
    return other.chance < this.chance ? 'más' : 'menos';
  }
}
