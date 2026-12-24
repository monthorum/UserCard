import { describe, expect, it } from 'vitest';
import { KEYS, MESSAGES, Path, SENT, matches } from '../../src/comic/Path.js';
import { checkStory } from '../../src/comic/checkStory.js';
import { deepFreeze } from '../../src/comic/freeze.js';
import { SYMBOLS } from '../../src/comic/ink.js';
import { EXTRA_KEYS, PROLOGUE_NAMES } from '../../src/comic/scenes.js';
import { CLOSINGS, DECISIONS, ENDINGS, NOTEBOOK, PROLOGUE } from '../../src/comic/story.js';

const STORY = { endings: ENDINGS, decisions: DECISIONS, closings: CLOSINGS, prologue: PROLOGUE };
const DRAWN = { scenes: PROLOGUE_NAMES, extras: EXTRA_KEYS, symbols: Object.keys(SYMBOLS) };

describe('Reglas del cómic (spec 22)', () => {
  it('hay 17 caminos distintos y 70 mensajes posibles, siempre con cuatro golpes', () => {
    expect(new Set(KEYS).size).toBe(17);
    expect(MESSAGES).toHaveLength(70);
    expect(MESSAGES).toContain(SENT);
    for (const [code] of NOTEBOOK) expect(MESSAGES).toContain(code);
  });

  it.each([
    ['DPCS', 1, '8 de 8', '1,4 %', true],
    ['DPFN', 4, '6 de 8', '24,3 %', false],
    ['DMFS', 7, '4 de 8', '75,7 %', false],
    ['APCS', 9, '4 de 4', '8,6 %', false],
    ['APFN', 12, '3 de 4', '32,9 %', false],
    ['AMFN', 16, '2 de 4', '68,6 %', false],
    ['X', 17, 'Sin mensaje', '100 %', false],
  ])('el camino %s da la lectura y el azar esperados', (key, number, score, chance, trusted) => {
    const path = new Path(key);
    expect([path.key, path.number, path.score, path.chanceText, path.trusted]).toEqual([key, number, score, chance, trusted]);
  });

  it('las cifras de la simulación del artículo son las del juego', () => {
    const chance = (hits) => (MESSAGES.filter((m) => matches(m, SENT) >= hits).length / 70) * 100;
    expect([8, 6, 4].map((h) => Math.round(chance(h) * 10) / 10)).toEqual([1.4, 24.3, 75.7]);
  });

  it('el camino sale de las decisiones, y bajar caminando lo termina', () => {
    expect(Path.from([])).toBeNull();
    expect(Path.from(['H', 'D', 'P', 'C'])).toBeNull();
    expect(Path.from(['H', 'D', 'P', 'C', 'S']).key).toBe('DPCS');
    expect(Path.from(['X']).walks).toBe(true);
    expect(Path.from(['X']).reading).toBe('');
    expect(() => new Path('ZZZZ')).toThrow('El camino "ZZZZ" no existe');
  });

  it('un vecino cambia una sola decisión', () => {
    const path = new Path('DPCS');
    expect([0, 1, 2, 3, 4].map((i) => path.neighbor(i).key)).toEqual(['X', 'APCS', 'DMCS', 'DPFS', 'DPCN']);
    expect(new Path('X').neighbor(1)).toBeNull();
    expect(path.compare(path.neighbor(4))).toBe('igual');
    expect(path.compare(path.neighbor(3))).toBe('menos');
    expect(new Path('DPFS').compare(path)).toBe('más');
  });

  it('el guion no se puede cambiar mientras corre', () => {
    expect(Object.isFrozen(ENDINGS.DPCS.lines[0])).toBe(true);
    expect(deepFreeze(3)).toBe(3);
    expect(deepFreeze(null)).toBeNull();
  });
});

describe('Revisión del guion en el build', () => {
  const edit = (change) => {
    const copy = structuredClone(STORY);
    change(copy);
    return checkStory(copy, DRAWN);
  };

  it('el guion publicado está completo', () => {
    expect(checkStory(STORY, DRAWN)).toEqual([]);
  });

  it.each([
    ['falta un final', (s) => delete s.endings.X, 'falta el final X'],
    ['falta un texto', (s) => (s.endings.DPCS.lesson = ' '), 'le falta "lesson"'],
    ['avión desconocido', (s) => (s.endings.DPCS.plane = 'cohete'), 'avión desconocido'],
    ['símbolo inexistente', (s) => (s.endings.DPCS.mark = 'corazon'), 'usa un símbolo que no existe'],
    ['viñeta extra sin dibujo', (s) => s.endings.DPCS.lines.push({ panel: true }), 'no calza con su dibujo'],
    ['quién habla', (s) => (s.endings.DPCS.lines[0].who = 'Z'), 'la línea 1 no es válida'],
    ['tipo de globo', (s) => (s.endings.DPCS.lines[0].kind = 'canta'), 'la línea 1 no es válida'],
    ['una decisión menos', (s) => s.decisions.pop(), 'deben ser cinco decisiones'],
    ['una opción menos', (s) => s.decisions[0].options.pop(), 'la decisión 1 debe tener dos opciones'],
    ['sin explicación', (s) => (s.decisions[2].why = ''), 'a la decisión 3 le falta "why"'],
    ['cierre vacío', (s) => (s.closings.stay.lines[0].text = ''), 'cierre stay'],
    ['prólogo sin viñeta', (s) => (s.prologue[0].scene = 'playa'), 'usa la viñeta "playa"'],
  ])('%s: detiene el build', (_, change, message) => {
    expect(edit(change).join('\n')).toContain(message);
  });
});
