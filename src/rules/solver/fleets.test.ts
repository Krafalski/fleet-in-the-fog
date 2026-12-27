import { describe, expect, test } from 'vitest';
import { score } from '../game';
import { allFleets, averageLeft, fleetsLeft, outcome, outcomeOf, split, worstCase, type Clue, infoGained } from './fleets';

const ALL = allFleets(5);

describe('every fleet, and the fleets left', () => {
  test('the Open Sea has 7,776 fleets, each different', () => {
    expect(ALL).toHaveLength(7776);
    expect(new Set(ALL.map((f) => f.join(''))).size).toBe(7776);
    expect(ALL[0]).toEqual([0, 0, 0, 0, 0]);
    expect(ALL[7775]).toEqual([5, 5, 5, 5, 5]);
  });
  test('the fast scoring always agrees with the game\'s (every guess against a spread of fleets)', () => {
    for (let g = 0; g < ALL.length; g += 7) {
      for (let f = g % 13; f < ALL.length; f += 97) {
        expect(outcome(ALL[g], ALL[f])).toBe(outcomeOf(score(ALL[g], ALL[f])));
      }
    }
  });
  test('the fleets left fit every clue, and the real fleet is always among them', () => {
    const fleet = [3, 1, 1, 4, 0];
    const clues: Clue[] = [[0, 0, 1, 1, 2], [1, 3, 4, 4, 1]].map((guess) => ({ kind: 'row', guess, feedback: score(guess, fleet) }));
    const left = fleetsLeft(clues, ALL);
    expect(left.some((f) => f.join() === fleet.join())).toBe(true);
    expect(left.length).toBeLessThan(200);
    for (const f of left) for (const c of clues) if (c.kind === 'row') expect(score(c.guess, f)).toEqual(c.feedback);
  });
  test('hints are clues too: a Lookout rules a ship out, a spyglass pins a ship in its spot', () => {
    expect(fleetsLeft([{ kind: 'out', ship: 5 }], ALL)).toHaveLength(5 ** 5);
    expect(fleetsLeft([{ kind: 'pinned', spot: 2, ship: 3 }], ALL)).toHaveLength(6 ** 4);
  });
  test('a guess splits the fleets: the groups add back up to all of them', () => {
    const groups = split([0, 0, 1, 2, 3], ALL);
    expect([...groups.values()].reduce((a, b) => a + b)).toBe(7776);
  });
  test("the openers (TRAINING-PLAN.md): Knuth's shape leaves at most 1,303; two pairs and a single, about 856 on average", () => {
    expect(worstCase([0, 0, 1, 2, 3], ALL)).toBe(1303);
    expect(Math.round(averageLeft([0, 0, 1, 1, 2], ALL))).toBe(856);
    expect(averageLeft([0, 0, 1, 1, 2], ALL)).toBeLessThan(averageLeft([0, 0, 1, 2, 3], ALL));
  });
  test('information gained runs from 0 (every fleet left) to 1 (one left), halfway at the square root', () => {
    expect(infoGained(7776, 5)).toBe(0);
    expect(infoGained(1, 5)).toBe(1);
    expect(Math.abs(infoGained(Math.sqrt(7776), 5) - 0.5) < 1e-9).toBe(true);
  });
});
