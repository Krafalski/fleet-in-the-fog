import { describe, expect, test } from 'vitest';
import { newGame } from './reducer';
import type { GameState } from '../model/game';
import { hintNote, hintsAt, hintsInAll, hintsLine } from './hintCount';

const game: GameState = {
  ...newGame('2026-12-28', 'hard'),
  hintLog: [{ kind: 'out', ship: 0, row: 3 }, { kind: 'pinned', spot: 1, ship: 2, row: 5 }, { kind: 'pinned', spot: 2, ship: 1, row: 5 },
    { kind: 'pinned', spot: 3, ship: 3, row: 5 }, { kind: 'out', ship: 4, row: 5 }],
};

describe('hint counts', () => {
  test('counts the hints used while a row was built', () => {
    expect(hintsAt(game, 3)).toEqual({ lookouts: 1, spyglasses: 0 });
    expect(hintsAt(game, 5)).toEqual({ lookouts: 1, spyglasses: 3 });
    expect(hintsAt(game, 0)).toEqual({ lookouts: 0, spyglasses: 0 });
  });
  test('says them in words', () => {
    expect(hintNote(hintsAt(game, 3))).toBe('You used a Lookout on this row.');
    expect(hintNote(hintsAt(game, 5))).toBe('You used a Lookout and 3 spyglasses on this row.');
    expect(hintNote({ lookouts: 0, spyglasses: 1 })).toBe('You used a spyglass on this row.');
    expect(hintsLine(hintsInAll(game))).toBe('Hints: 2 Lookouts, 3 spyglasses');
    expect(hintsLine({ lookouts: 1, spyglasses: 0 })).toBe('Hints: 1 Lookout');
    expect(hintsLine({ lookouts: 0, spyglasses: 0 })).toBe('Hints: none');
  });
});
