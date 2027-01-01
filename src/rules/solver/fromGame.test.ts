import { describe, expect, test } from 'vitest';
import { finishedGame } from '../../data/scenarios.testkit';
import { puzzleForDate } from '../game';
import { allFleets, fleetsLeft } from './fleets';
import { cluesBefore, fleetOf, hintRowsGuessed, hintsOf, fleetsAfter, stepsOf } from './fromGame';

const DAY = '2026-12-20';
const game = () => finishedGame(DAY, 'hard', 'won', { wrong: 3 }); // 3 misses, then the fleet: 4 rows

describe('the clues before each row', () => {
  test('row 1 starts with nothing; each later row has the rows before it', () => {
    const g = game();
    expect(cluesBefore(g, 0)).toEqual([]);
    expect(cluesBefore(g, 2).map((c) => c.kind)).toEqual(['row', 'row']);
  });
  test('a hint joins from the row it was used before, not earlier', () => {
    const g = { ...game(), hintLog: [{ kind: 'out' as const, ship: 1 as const, row: 2 }] };
    expect(cluesBefore(g, 1).some((c) => c.kind === 'out')).toBe(false);
    expect(cluesBefore(g, 2)[0]).toEqual({ kind: 'out', ship: 1 });
  });
  test("an older save's hints count only before its last row (never sooner than they came), and it says so", () => {
    const g = { ...game(), ruledOut: [4 as const], locked: [null, 2 as const, null, null, null], hintLog: undefined };
    const last = g.guesses.length - 1;
    expect(hintsOf(g)).toEqual([{ kind: 'out', ship: 4, row: last }, { kind: 'pinned', spot: 1, ship: 2, row: last }]);
    expect(cluesBefore(g, 0)).toEqual([]); // row 1 knew nothing yet
    expect(hintRowsGuessed(g)).toBe(true);
    expect(hintRowsGuessed(game())).toBe(false);
  });
  test("the day's fleet always fits every clue", () => {
    const g = game();
    expect(fleetOf(g)).toEqual(puzzleForDate(DAY, 'hard').code);
    for (let row = 0; row <= g.guesses.length; row++) {
      const left = fleetsLeft(cluesBefore(g, row), allFleets(5)).map((f) => f.join(''));
      expect(left.includes(fleetOf(g).join(''))).toBe(true);
    }
  });

  test('fleets left: only the fleet after the winning row, and never more than the row before', () => {
    const g = game();
    const left = g.guesses.map((_, row) => fleetsAfter(g, row).length);
    expect(left[left.length - 1]).toBe(1);
    left.slice(1).forEach((n, i) => expect(n <= left[i]).toBe(true));
    expect(fleetsAfter(g, 0, fleetOf(g)).length).toBe(1); // any row that is the fleet leaves just it
  });
});

describe('steps: rows plus hints, one step each', () => {
  test('your steps count every hint; a helper counts the hints used before its last row', () => {
    const g = { ...game(), hintLog: [{ kind: 'out' as const, ship: 0, row: 1 }, { kind: 'pinned' as const, spot: 2, ship: 3, row: 3 }] };
    expect(stepsOf(g)).toBe(6);    // 4 rows and 2 hints
    expect(stepsOf(g, 3)).toBe(4); // a helper done in 3 rows used only the hint before row 2
    expect(stepsOf({ ...g, hintLog: [] })).toBe(4);
  });
});
