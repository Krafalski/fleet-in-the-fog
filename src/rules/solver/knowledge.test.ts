import { describe, expect, test } from 'vitest';
import { score } from '../game';
import { allFleets, fleetsLeft, type Clue } from './fleets';
import { knowledgeOf, knownLine, knownSince, shipCount, slotMarks, sureCounts } from './knowledge';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';

const ALL = allFleets(5);
const row = (guess: number[], fleet: number[]): Clue => ({ kind: 'row', guess, feedback: score(guess, fleet) });

describe("what's certain", () => {
  test('nothing at the start', () => {
    expect(knowledgeOf(ALL, 5)).toMatchObject({ spots: [null, null, null, null, null], atLeast: [0, 0, 0, 0, 0, 0], atMost: [5, 5, 5, 5, 5, 5], ruledOut: [] });
  });
  test('a row with nothing right rules its ships out', () => {
    const k = knowledgeOf(fleetsLeft([row([0, 0, 1, 1, 2], [3, 4, 5, 5, 3])], ALL), 5);
    expect(k.ruledOut).toEqual([0, 1, 2]);
  });
  test('a ship surely in the fleet counts, and a spot every fleet agrees on is known', () => {
    const k = knowledgeOf([[1, 2, 3, 3, 0], [1, 3, 2, 3, 0], [1, 3, 3, 2, 5]], 5);
    expect(k.spots).toEqual([1, null, null, null, null]);
    expect(k.atLeast).toEqual([0, 1, 1, 2, 0, 0]);
    expect(k.ruledOut).toEqual([4]);
  });
  test('one fleet left: every spot known', () => {
    expect(knowledgeOf([[4, 4, 0, 1, 2]], 5).spots).toEqual([4, 4, 0, 1, 2]);
  });
  test('the row each spot became known (for "you could have known")', () => {
    const byRow = [knowledgeOf(ALL, 5), knowledgeOf([[1, 2, 3, 3, 0], [1, 3, 2, 3, 0]], 5), knowledgeOf([[1, 3, 2, 3, 0]], 5)];
    expect(knownSince(byRow, 5)).toEqual([1, 2, 2, 1, 1]);
  });

  test("each ship in a row: glowing where it's known, softer where it's surely in, dimmed where it's out", () => {
    const k = knowledgeOf([[1, 2, 3, 3, 0], [1, 3, 2, 3, 0], [1, 3, 3, 2, 5]], 5);
    // the second red: the fleet has just one, found in spot 1, so this one is in the wrong spot
    expect(slotMarks(k, [1, 3, 4, 5, 1])).toEqual(['known', 'sure', 'out', null, 'elsewhere']);
    // a ship in the fleet, but in a spot known to hold another ship: it goes somewhere else
    expect(slotMarks(k, [3, 3, 4, 5, 1])[0]).toBe('elsewhere');
  });
  test('a ship in the fleet but never in this spot goes elsewhere; every one found: the extra copies are in the wrong spot', () => {
    // one yellow (0), known in spot 3; one purple (1), known in spot 1
    const k = knowledgeOf([[1, 3, 0, 4, 5], [1, 3, 0, 5, 4], [1, 4, 0, 3, 5]], 5);
    expect(slotMarks(k, [1, 3, 0, 0, 3])).toEqual(['known', 'sure', 'known', 'elsewhere', 'elsewhere']); // no fleet has a red in spot 5
    expect(slotMarks(k, [2, 1, 2, 2, 2])[1]).toBe('elsewhere');
  });
  test("how many of a ship: the number once it's certain, '?' while it isn't", () => {
    const k = knowledgeOf([[1, 3, 3, 0, 5], [1, 3, 0, 3, 3]], 5);
    expect(shipCount(k, 1)).toBe('1');
    expect(shipCount(k, 3)).toBe('?');
  });
  test('two or more dashed ships of a kind in a row show the count', () => {
    const k = knowledgeOf([[1, 3, 3, 0, 5], [1, 3, 0, 3, 3], [1, 0, 3, 3, 5]], 5);
    const ships = [1, 3, 3, 4, 0];
    const marks = slotMarks(k, ships);
    expect(marks).toEqual(['known', 'sure', 'sure', 'out', 'elsewhere']);
    expect(sureCounts(k, ships, marks)).toEqual([null, '?', '?', null, null]);
  });
  test('the same, in words', () => {
    const k = knowledgeOf([[1, 2, 3, 3, 0], [1, 3, 2, 3, 0], [1, 3, 3, 2, 5]], 5);
    const n = (ship: number) => SHIP_NAMES[SHIP_KINDS[ship]];
    expect(knownLine(k)).toBe(`Known: ${n(1)} in spot 1. At least 1 ${n(2)}, at least 2 ${n(3)}. Ruled out: ${n(4)}.`);
    expect(knownLine(knowledgeOf(ALL, 5))).toBe('');
  });
});
