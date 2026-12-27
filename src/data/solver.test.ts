import { describe, expect, test } from 'vitest';
import { finishedGame } from './scenarios.testkit';
import { askHelper, playGame } from './solver';
import { fleetOf } from '../rules/solver/fromGame';
import { openerFor } from '../rules/solver/helpers';

describe('asking a helper', () => {
  test('without a worker (here, in tests), the answer is worked out on the page', async () => {
    expect(await askHelper({ helper: 'knuth', clues: [], slots: 5, dateKey: '2026-12-26' })).toEqual(openerFor('knuth', '2026-12-26'));
  });
});

describe("a helper's whole game", () => {
  const game = finishedGame('2026-12-20', 'hard', 'won', { wrong: 3 });
  test('from scratch: the pilot finds the fleet in 6 or fewer, ending on it', async () => {
    const rows = await playGame('knuth', game);
    expect(rows.length <= 6).toBe(true);
    expect(rows[rows.length - 1]).toEqual(fleetOf(game));
  });
  test('from your opener: it starts with your row 1, then plays its own way', async () => {
    const rows = await playGame('knuth', game, game.guesses.slice(0, 1));
    expect(rows[0]).toEqual(game.guesses[0]);
    expect(rows[rows.length - 1]).toEqual(fleetOf(game));
  });
  test('a pinned spot from a spyglass is kept in every row after it', async () => {
    const fleet = fleetOf(game);
    const hinted = { ...game, hintLog: [{ kind: 'pinned' as const, spot: 2, ship: fleet[2], row: 1 }] };
    const rows = await playGame('steady', hinted);
    rows.slice(1).forEach((row) => expect(row[2]).toBe(fleet[2]));
  });
});
