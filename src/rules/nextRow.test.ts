import { describe, expect, test } from 'vitest';
import { newGame } from './reducer';
import { score } from './game';
import type { GameState } from '../model/game';
import type { Ship } from '../model/ids';
import { reviewRow, reviewRows } from './solver/fromGame';
import { helperBoard } from './nextRow';

const FLEET: Ship[] = [3, 2, 1, 3, 1];
function played(rows: Ship[][]): GameState {
  const won = rows[rows.length - 1].every((s, i) => s === FLEET[i]);
  return { ...newGame('2026-12-28', 'hard'), guesses: rows, feedback: rows.map((r) => ({ ...score(r, FLEET), spots: [] })),
    status: won ? 'won' : 'lost', answer: FLEET };
}
const game = played([[0, 0, 1, 1, 1], [0, 0, 0, 2, 1], [2, 2, 1, 1, 3], FLEET]);
const yours = reviewRows(game);

describe("the helper's board on a row step", () => {
  test('copies your rows, then adds its own pick for the next row', () => {
    const picks: Record<number, Ship[]> = { 0: [4, 4, 5, 5, 0], 1: [5, 5, 4, 4, 2], 2: [4, 4, 4, 4, 4] };
    const board = helperBoard(game, yours, 1, (row) => (picks[row] ? reviewRow(game, row, picks[row]) : null), 'Knuth');
    expect(board.copies).toBe(2);
    expect(board.rows.slice(0, 2)).toEqual(yours.slice(0, 2));
    expect(board.rows[2].ships).toEqual(picks[2]);
    expect(board.line).toMatch(/^Knuth's next row can't be the fleet: it's a row to learn more\. It would narrow the [\d,]+ fleets left to [\d,]+\.$/);
  });
  test('waits with an empty row while the pick is worked out', () => {
    const board = helperBoard(game, yours, 0, (row) => (row === 0 ? reviewRow(game, 0, [4, 4, 4, 4, 4]) : null), 'Knuth');
    expect(board.rows[1].ships).toBe(null);
    expect(board.line).toBe(null);
  });
  test('stops at the first pick that is the fleet', () => {
    const board = helperBoard(game, yours, 2, (row) => reviewRow(game, row, row === 1 ? FLEET : [4, 4, 4, 4, 4]), 'Knuth');
    expect(board.foundAt).toBe(1);
    expect(board.rows).toHaveLength(2);
    expect(board.line).toBe('Knuth would have found it on row 2.');
  });
  test('adds nothing after your winning row', () => {
    const board = helperBoard(game, yours, 3, (row) => reviewRow(game, row, [4, 4, 4, 4, 4]), 'Knuth');
    expect(board.rows).toHaveLength(4);
    expect(board.line).toBe(null);
  });
});
