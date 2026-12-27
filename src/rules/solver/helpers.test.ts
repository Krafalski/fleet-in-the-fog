import { describe, expect, test } from 'vitest';
import { score } from '../game';
import type { Helper } from '../review';
import { allFleets, type Clue, type Fleet } from './fleets';
import { nextGuess, openerFor } from './helpers';

const ALL = allFleets(5);
const shape = (fleet: Fleet) => [...new Set(fleet)].map((s) => fleet.filter((x) => x === s).length).sort().reverse().join('+');

// Plays a whole game. Every game of each helper on all 7,776 fleets was checked once (docs/TRAINING-PLAN.md);
// here a spread of fleets, with answers shared between games (like data/solver.ts) to stay quick.
const asked = new Map<string, Fleet>();
function play(helper: Helper, fleet: Fleet): number {
  const clues: Clue[] = [];
  for (let n = 1; ; n++) {
    const key = helper + JSON.stringify(clues);
    if (!asked.has(key)) asked.set(key, nextGuess(helper, clues, 5, '2026-12-26'));
    const guess = asked.get(key)!;
    const feedback = score(guess, fleet);
    if (feedback.exact === 5 || n > 10) return n;
    clues.push({ kind: 'row', guess, feedback });
  }
}

describe('the helpers', () => {
  test("openers keep each helper's shape; colors and order change with the day, the same all day", () => {
    expect(shape(openerFor('knuth', '2026-12-26'))).toBe('2+1+1+1');
    expect(shape(openerFor('explorer', '2026-12-26'))).toBe('2+2+1');
    expect(openerFor('knuth', '2026-12-26')).toEqual(openerFor('knuth', '2026-12-26'));
    const days = ['2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29'].map((d) => openerFor('knuth', d).join(''));
    expect(new Set(days).size).toBeGreaterThan(1);
  });
  test('row 1 is the opener; with one fleet left, that fleet', () => {
    expect(nextGuess('knuth', [], 5, '2026-12-26')).toEqual(openerFor('knuth', '2026-12-26'));
    const fleet = [2, 4, 4, 0, 1];
    const clues: Clue[] = [{ kind: 'pinned', spot: 0, ship: 2 }, { kind: 'pinned', spot: 1, ship: 4 }, { kind: 'pinned', spot: 2, ship: 4 },
      { kind: 'pinned', spot: 3, ship: 0 }, { kind: 'row', guess: [3, 3, 3, 3, 1], feedback: score([3, 3, 3, 3, 1], fleet) }];
    expect(nextGuess('steady', clues, 5, '2026-12-26')).toEqual(fleet);
  });
  test('the ferry captain only guesses fleets that still fit', () => {
    const fleet = [5, 1, 0, 0, 3];
    const g1 = nextGuess('steady', [], 5, '2026-12-26');
    const clues: Clue[] = [{ kind: 'row', guess: g1, feedback: score(g1, fleet) }];
    const g2 = nextGuess('steady', clues, 5, '2026-12-26');
    expect(score(g1, g2)).toEqual(clues[0].kind === 'row' ? clues[0].feedback : null);
  });
  test('each helper finds a spread of fleets, the pilot never in more than 6', () => {
    for (const helper of ['knuth', 'explorer', 'steady'] as Helper[]) {
      for (let k = 0; k < ALL.length; k += 1999) {
        const n = play(helper, ALL[k]);
        expect(n).toBeLessThanOrEqual(helper === 'knuth' ? 6 : 7);
      }
    }
  });
});
