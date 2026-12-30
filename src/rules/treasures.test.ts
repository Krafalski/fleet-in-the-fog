import { describe, expect, test } from 'vitest';
import { newGame } from './reducer';
import { score } from './game';
import type { GameState } from '../model/game';
import type { Ship } from '../model/ids';
import { treasureList, treasuresFor } from './treasures';

const FLEET: Ship[] = [3, 1, 4, 1, 5];
function played(rows: Ship[][]): GameState {
  const won = rows[rows.length - 1].every((s, i) => s === FLEET[i]);
  return { ...newGame('2026-12-27', 'hard'), guesses: rows, feedback: rows.map((r) => ({ ...score(r, FLEET), spots: [] })),
    status: won ? 'won' : 'lost', answer: FLEET };
}

describe('treasures', () => {
  test('beating Knuth is a pearl, tying him is coral, and a lost game finds nothing', () => {
    const g = played([[0, 0, 1, 2, 3], [5, 1, 4, 1, 3], FLEET]);
    expect(treasuresFor(g, { knuth: 4 })).toContain('pearl');
    expect(treasuresFor(g, { knuth: 3 })).toContain('coral');
    expect(treasuresFor(g, { knuth: 2 })).not.toContain('pearl');
    expect(treasuresFor(played([[0, 0, 1, 2, 3]]), { knuth: 5 })).toEqual([]);
  });
  test("each helper's pearl and coral are measured against that helper's own game", () => {
    const g = played([[0, 0, 1, 2, 3], [5, 1, 4, 1, 3], FLEET]);
    const found = treasuresFor(g, { knuth: 3, steady: 5, explorer: 2 });
    expect(found).toContain('coral');
    expect(found).toContain('pearl-steady');
    expect(found).not.toContain('pearl');
    expect(found).not.toContain('pearl-explorer');
    expect(found).not.toContain('coral-explorer');
  });
  test('nothing wasted: every row could have been the fleet', () => {
    const fits = played([[0, 0, 1, 2, 3], FLEET]); // row 1 could be anything; row 2 is the fleet itself
    expect(treasuresFor(fits, {})).toContain('conch');
    const wasted = played([[0, 0, 1, 2, 3], [0, 0, 1, 2, 3], FLEET]); // the same row twice can't be the fleet
    expect(treasuresFor(wasted, {})).not.toContain('conch');
  });
  test('sharp eyes: a ship certain in its spot stays there; nothing certain before the last row earns nothing', () => {
    expect(treasuresFor(played([[0, 0, 1, 2, 3], FLEET]), {})).not.toContain('glass');
    const pinned = { kind: 'pinned' as const, spot: 0, ship: 3 as Ship, row: 0 }; // a spyglass makes spot 1 certain
    const kept = { ...played([[3, 0, 0, 2, 2], [3, 1, 4, 1, 0], FLEET]), hintLog: [pinned] };
    expect(treasuresFor(kept, {})).toContain('glass');
    const moved = { ...played([[3, 0, 0, 2, 2], [1, 3, 4, 1, 0], FLEET]), hintLog: [pinned] };
    expect(treasuresFor(moved, {})).not.toContain('glass');
  });
  test('the end card names them in a sentence', () => {
    expect(treasureList(['pearl', 'glass'])).toBe('a white pearl and a piece of sea glass');
    expect(treasureList(['coral-explorer'])).toBe('a piece of bubble coral');
  });
});
