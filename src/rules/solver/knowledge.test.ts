import { describe, expect, test } from 'vitest';
import { score } from '../game';
import { allFleets, fleetsLeft, type Clue } from './fleets';
import { knowledgeOf, knownLine, knownSince, slotMarks } from './knowledge';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';

const ALL = allFleets(5);
const row = (guess: number[], fleet: number[]): Clue => ({ kind: 'row', guess, feedback: score(guess, fleet) });

describe("what's certain", () => {
  test('nothing at the start', () => {
    expect(knowledgeOf(ALL, 5)).toEqual({ spots: [null, null, null, null, null], atLeast: [0, 0, 0, 0, 0, 0], ruledOut: [] });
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
    expect(slotMarks(k, [1, 3, 4, 5, 1])).toEqual(['known', 'sure', 'out', null, 'sure']);
    // a ship in the fleet, but in a spot known to hold another ship: no "surely here" ring
    expect(slotMarks(k, [3, 3, 4, 5, 1])[0]).toBe(null);
  });
  test('the same, in words', () => {
    const k = knowledgeOf([[1, 2, 3, 3, 0], [1, 3, 2, 3, 0], [1, 3, 3, 2, 5]], 5);
    const n = (ship: number) => SHIP_NAMES[SHIP_KINDS[ship]];
    expect(knownLine(k)).toBe(`Known: ${n(1)} in spot 1. At least 1 ${n(2)}, at least 2 ${n(3)}. Ruled out: ${n(4)}.`);
    expect(knownLine(knowledgeOf(ALL, 5))).toBe('');
  });
});
