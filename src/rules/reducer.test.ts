import { describe, expect, test } from 'vitest';
import { alreadyGuessed, boardRows, canLogGuess, flaggedOut, newGame, noMatchShips, reducer, totalGuesses, tryOfRow } from './reducer';
import type { Action } from './reducer';
import type { Ship } from '../model/ids';
import type { GameState } from '../model/game';

function play(state: GameState, ...actions: Action[]): GameState {
  return actions.reduce(reducer, state);
}
const start = () => newGame('2026-11-15', 'easy');

describe('placing ships', () => {
  test('picking ships fills the row from the left', () => {
    const s = play(start(), { type: 'PICK_SHIP', ship: 4 }, { type: 'PICK_SHIP', ship: 2 }, { type: 'PICK_SHIP', ship: 4 });
    expect(s.current).toEqual([4, 2, 4, null]);
  });
  test('tap an empty spot first and the next ship goes there', () => {
    const s = play(start(), { type: 'TAP_SLOT', slot: 2 }, { type: 'PICK_SHIP', ship: 5 }, { type: 'PICK_SHIP', ship: 0 });
    expect(s.current).toEqual([0, null, 5, null]);
    expect(s.cursor).toBe(null);
  });
  test('picking a ship when the row is full does nothing', () => {
    const full = play(start(), ...[0, 1, 2, 3].map((ship): Action => ({ type: 'PICK_SHIP', ship })));
    expect(play(full, { type: 'PICK_SHIP', ship: 5 })).toEqual(full);
  });
});

describe('rearranging', () => {
  const filled = () => play(start(), { type: 'PICK_SHIP', ship: 1 }, { type: 'PICK_SHIP', ship: 5 });

  test('tap a placed ship to take it off', () => {
    const s = play(filled(), { type: 'TAP_SLOT', slot: 0 });
    expect(s.current).toEqual([null, 5, null, null]);
  });
  test('the next ship picked goes where the removed one was', () => {
    const s = play(filled(), { type: 'TAP_SLOT', slot: 0 }, { type: 'PICK_SHIP', ship: 3 });
    expect(s.current).toEqual([3, 5, null, null]);
  });
  test('tapping the chosen spot again lets go of it', () => {
    const s = play(filled(), { type: 'TAP_SLOT', slot: 3 }, { type: 'TAP_SLOT', slot: 3 }, { type: 'PICK_SHIP', ship: 2 });
    expect(s.current).toEqual([1, 5, 2, null]);
  });
  test('clear row empties everything', () => {
    expect(play(filled(), { type: 'CLEAR_ROW' }).current).toEqual([null, null, null, null]);
  });
});

describe('logging a guess', () => {
  test('Log guess is only allowed when the row is full', () => {
    let s = play(start(), { type: 'PICK_SHIP', ship: 2 }, { type: 'PICK_SHIP', ship: 2 }, { type: 'PICK_SHIP', ship: 2 });
    expect(canLogGuess(s)).toBe(false);
    s = play(s, { type: 'PICK_SHIP', ship: 2 });
    expect(canLogGuess(s)).toBe(true);
  });
  test('a scored guess is added to the board and the row resets', () => {
    const s = play(start(), { type: 'GUESS_SCORED', guess: [0, 1, 2, 3], feedback: { exact: 1, near: 2 }, status: 'playing', answer: null });
    expect(s.guesses).toEqual([[0, 1, 2, 3]]);
    expect(s.feedback).toEqual([{ exact: 1, near: 2 }]);
    expect(s.current).toEqual([null, null, null, null]);
  });
  test('after a win the board is frozen', () => {
    const won = play(start(), { type: 'GUESS_SCORED', guess: [0, 1, 2, 3], feedback: { exact: 4, near: 0 }, status: 'won', answer: [0, 1, 2, 3] });
    const after = play(won, { type: 'PICK_SHIP', ship: 1 }, { type: 'TAP_SLOT', slot: 0 });
    expect(after).toEqual(won);
    expect(canLogGuess(after)).toBe(false);
  });
});

describe('hints', () => {
  test('a hinted ship is greyed out and taken off the row, and can still be picked (to help rule out others)', () => {
    let s = play(start(), { type: 'PICK_SHIP', ship: 2 }, { type: 'HINT_GIVEN', ship: 2 });
    expect(s.ruledOut).toEqual([2]);
    expect(s.hintsUsed).toBe(1);
    expect(s.current[0]).toBe(null);
    s = play(s, { type: 'PICK_SHIP', ship: 2 });
    expect(s.current[0]).toBe(2);
  });
});

describe('replay', () => {
  const guess = (status: 'playing' | 'won' | 'lost'): Action =>
    ({ type: 'GUESS_SCORED', guess: [0, 1, 2, 3], feedback: { exact: 1, near: 0 }, status, answer: status === 'playing' ? null : [3, 3, 1, 1] });

  test('clears the board but keeps counting guesses and hints', () => {
    const s = play(start(), guess('playing'), guess('playing'), { type: 'HINT_GIVEN', ship: 5 }, { type: 'REPLAY' });
    expect(s.guesses).toEqual([]);
    expect(s.feedback).toEqual([]);
    expect(s.rounds).toBe(2);
    expect(totalGuesses(s)).toBe(2);
    expect(s.ruledOut).toEqual([5]);
    expect(totalGuesses(play(s, guess('playing')))).toBe(3);
  });
  test('works after the game is over, and hides the answer again', () => {
    const s = play(start(), guess('lost'), { type: 'REPLAY' });
    expect(s.status).toBe('playing');
    expect(s.answer).toBe(null);
  });
});

describe('alreadyGuessed', () => {
  test('spots a row that was already logged, and only an exact match', () => {
    let s = newGame('2026-11-16', 'easy');
    s = reducer(s, { type: 'GUESS_SCORED', guess: [0, 1, 2, 3], feedback: { exact: 0, near: 0 }, status: 'playing', answer: null });
    s = { ...s, current: [0, 1, 2, 3] };
    expect(alreadyGuessed(s)).toBe(true);
    s = { ...s, current: [0, 1, 3, 2] };
    expect(alreadyGuessed(s)).toBe(false);
  });
});

describe('practice actions', () => {
  test('giving up ends the game and shows the answer', () => {
    const s = reducer(newGame('practice-1', 'practice'), { type: 'GAVE_UP', answer: [0, 1, 2, 3, 4] });
    expect(s.status).toBe('lost');
    expect(s.answer).toEqual([0, 1, 2, 3, 4]);
  });
  test('a practice game takes its own marks and spots, and its rows follow them', () => {
    const s = newGame('practice-1', 'practice', [], { perSpot: false, slots: 6 });
    expect(s.perSpot).toBe(false);
    expect(s.slots).toBe(6);
    expect(s.current).toHaveLength(6);
    expect(boardRows(s)).toBe(12); // totals: two a spot
    expect(boardRows(newGame('practice-1', 'practice', [], { perSpot: true, slots: 8 }))).toBe(8); // one a spot plus one, up to 8
  });
  test('each mode starts with its own feedback style', () => {
    expect(newGame('2026-11-17', 'easy').perSpot).toBe(true);
    expect(newGame('2026-11-17', 'hard').perSpot).toBe(false);
  });
});

describe('carrying right-spot ships', () => {
  const scored = (carry: boolean) => reducer(newGame('2026-11-17', 'easy'), {
    type: 'GUESS_SCORED', guess: [0, 1, 2, 3], status: 'playing', answer: null, carry,
    feedback: { exact: 2, near: 1, spots: ['exact', 'near', 'miss', 'exact'] },
  });
  test('with carry on, the next row starts with the ships that were in the right spot', () => {
    expect(scored(true).current).toEqual([0, null, null, 3]);
  });
  test('with carry off, the next row starts empty', () => {
    expect(scored(false).current).toEqual([null, null, null, null]);
  });
  test('a carried ship can be tapped out like any other', () => {
    const s = reducer(scored(true), { type: 'TAP_SLOT', slot: 0 });
    expect(s.current[0]).toBe(null);
  });
});

describe('reveal after a loss', () => {
  test('the fleet stays hidden until Reveal, and a Replay hides it again', () => {
    const lost: GameState = { ...newGame('2026-11-17', 'easy'), status: 'lost', answer: [0, 1, 2, 3] };
    expect(lost.revealed).toBe(false);
    const shown = reducer(lost, { type: 'REVEAL' });
    expect(shown.revealed).toBe(true);
    expect(reducer(shown, { type: 'REPLAY' }).revealed).toBe(false);
  });
  test('Reveal does nothing mid-game', () => {
    const game = newGame('2026-11-17', 'easy');
    expect(reducer(game, { type: 'REVEAL' }).revealed).toBe(false);
  });
});

describe('spyglass', () => {
  const hard = () => ({ ...newGame('2026-11-18', 'hard') });
  test('locks a ship in its spot, and every new row starts with it', () => {
    let s: GameState = reducer(hard(), { type: 'SPYGLASS', spot: 2, ship: 4, cost: 0 });
    expect(s.current[2]).toBe(4);
    expect(s.spyglasses).toBe(1);
    s = reducer(s, { type: 'GUESS_SCORED', guess: [0, 0, 4, 0, 0], feedback: { exact: 1, near: 0 }, status: 'playing', answer: null });
    expect(s.current).toEqual([null, null, 4, null, null]);
    s = reducer(s, { type: 'CLEAR_ROW' });
    expect(s.current[2]).toBe(4);
  });
  test("a locked ship can't be tapped off or replaced", () => {
    let s: GameState = reducer(hard(), { type: 'SPYGLASS', spot: 0, ship: 3, cost: 2 });
    s = reducer(s, { type: 'TAP_SLOT', slot: 0 });
    expect(s.current[0]).toBe(3);
    s = reducer(s, { type: 'PICK_SHIP', ship: 1 });
    expect(s.current[0]).toBe(3);
    expect(s.current[1]).toBe(1);
  });
  test('points add up, and a Replay keeps the locks', () => {
    let s: GameState = reducer(hard(), { type: 'SPYGLASS', spot: 0, ship: 3, cost: 2 });
    s = reducer(s, { type: 'SPYGLASS', spot: 1, ship: 3, cost: 0 });
    expect(s.spyglassPoints).toBe(2);
    s = reducer(s, { type: 'REPLAY' });
    expect(s.current.slice(0, 2)).toEqual([3, 3]);
  });
});

describe('when each hint came', () => {
  const row: Action = { type: 'GUESS_SCORED', guess: [0, 1, 2, 3, 4], feedback: { exact: 0, near: 1 }, status: 'playing', answer: null };
  test('each Lookout and spyglass keeps the number of rows logged before it', () => {
    const s = play(newGame('2026-11-18', 'hard'), { type: 'HINT_GIVEN', ship: 5 }, row, row,
      { type: 'SPYGLASS', spot: 1, ship: 3, cost: 2 }, { type: 'HINT_GIVEN', ship: 2 });
    expect(s.hintLog).toEqual([
      { kind: 'out', ship: 5, row: 0 },
      { kind: 'pinned', spot: 1, ship: 3, row: 2 },
      { kind: 'out', ship: 2, row: 2 },
    ]);
  });
  test('a Replay carries them in, known from the first row', () => {
    const s = play(newGame('2026-11-18', 'hard'), row, { type: 'HINT_GIVEN', ship: 5 }, { type: 'REPLAY' });
    expect(s.hintLog).toEqual([{ kind: 'out', ship: 5, row: 0 }]);
  });
  test('a ship already ruled out logs nothing new', () => {
    const s = play(newGame('2026-11-18', 'hard'), { type: 'HINT_GIVEN', ship: 5 }, { type: 'HINT_GIVEN', ship: 5 });
    expect(s.hintLog).toHaveLength(1);
  });
});

describe('dragging ships in the row', () => {
  test('drop on a ship: they swap; drop on an empty spot: it moves', () => {
    let s: GameState = { ...newGame('2026-11-18', 'easy'), current: [0, 1, null, 3] };
    s = reducer(s, { type: 'MOVE_SHIP', from: 0, to: 1 });
    expect(s.current).toEqual([1, 0, null, 3]);
    s = reducer(s, { type: 'MOVE_SHIP', from: 3, to: 2 });
    expect(s.current).toEqual([1, 0, 3, null]);
  });
  test("spyglass ships don't move, and nothing can be dropped on them", () => {
    let s: GameState = { ...newGame('2026-11-18', 'hard'), current: [4, 1, null, null, null], locked: [4, null, null, null, null] };
    expect(reducer(s, { type: 'MOVE_SHIP', from: 0, to: 2 }).current).toEqual(s.current);
    expect(reducer(s, { type: 'MOVE_SHIP', from: 1, to: 0 }).current).toEqual(s.current);
  });
});

describe('note flags', () => {
  const played = (): GameState => ({ ...newGame('2026-11-18', 'hard'), guesses: [[0, 1, 2, 3, 4]], feedback: [{ exact: 0, near: 1 }] });
  test('tapping cycles: right spot, wrong spot, not in fleet, then off', () => {
    let s = played();
    const order: (string | undefined)[] = [];
    for (let i = 0; i < 4; i++) { s = reducer(s, { type: 'NOTE', row: 0, spot: 2 }); order.push(s.notes['0:2']); }
    expect(order).toEqual(['exact', 'near', 'no', undefined]);
  });
  test('only finished rows take flags, and a Replay starts clean', () => {
    let s = reducer(played(), { type: 'NOTE', row: 1, spot: 0 });
    expect(Object.keys(s.notes).length).toBe(0);
    s = reducer(s, { type: 'NOTE', row: 0, spot: 0 });
    expect(reducer(s, { type: 'REPLAY' }).notes).toEqual({});
  });
});

describe('marking ships out (long press)', () => {
  test('toggles a ship in and out of your own marks', () => {
    let s = reducer(newGame('2026-11-18', 'easy'), { type: 'TOGGLE_OUT', ship: 2 });
    expect(s.markedOut).toEqual([2]);
    s = reducer(s, { type: 'TOGGLE_OUT', ship: 2 });
    expect(s.markedOut).toEqual([]);
  });
});

describe('keep trying after a loss', () => {
  // A Bay game lost after 6 guesses, with a note flag on the first row.
  function lostBay(): GameState {
    const row = [0, 0, 0, 0] as Ship[];
    const feedback = { exact: 0, near: 0, spots: ['none', 'none', 'none', 'none'] } as unknown as GameState['feedback'][number];
    return { ...newGame('2027-06-15', 'easy'), status: 'lost', guesses: Array(5).fill(row), feedback: Array(5).fill(feedback), notes: { '0:1': 'no' } };
  }

  test('adds 10 rows under the old ones and keeps guesses and flags', () => {
    const s = reducer(lostBay(), { type: 'KEEP_TRYING' });
    expect(s.status).toBe('playing');
    expect(s.guesses.length).toBe(5);
    expect(s.notes['0:1']).toBe('no');
    expect(s.tries).toEqual([5]);
    expect(boardRows(s)).toBe(15);
    expect(tryOfRow(s, 4)).toBe(0);
    expect(tryOfRow(s, 5)).toBe(1);
  });

  test('with "Carry correct ships to the next row" on, the new row starts with the last row\'s right-spot ships', () => {
    const lost = lostBay();
    const last = lost.guesses.length - 1;
    lost.guesses = [...lost.guesses.slice(0, last), [1, 2, 3, 4] as Ship[]];
    lost.feedback = [...lost.feedback.slice(0, last), { exact: 2, near: 0, spots: ['exact', 'miss', 'exact', 'miss'] } as GameState['feedback'][number]];
    expect(reducer(lost, { type: 'KEEP_TRYING', carry: true }).current).toEqual([1, null, 3, null]);
    expect(reducer(lost, { type: 'KEEP_TRYING' }).current).toEqual([null, null, null, null]);
  });

  test('a second Keep trying adds 10 more', () => {
    let s = reducer(lostBay(), { type: 'KEEP_TRYING' });
    s = { ...s, status: 'lost', guesses: [...s.guesses, ...Array(10).fill(s.guesses[0])] };
    s = reducer(s, { type: 'KEEP_TRYING' });
    expect(s.tries).toEqual([5, 15]);
    expect(boardRows(s)).toBe(25);
  });

  test('found on a Keep trying: the board ends at the winning row', () => {
    const s = reducer(lostBay(), { type: 'KEEP_TRYING' });
    expect(boardRows({ ...s, status: 'won', guesses: [...s.guesses, s.guesses[0]] })).toBe(6);
  });

  test('not after the fleet was revealed, and not on a win', () => {
    expect(reducer({ ...lostBay(), revealed: true }, { type: 'KEEP_TRYING' }).status).toBe('lost');
    expect(reducer({ ...lostBay(), status: 'won' }, { type: 'KEEP_TRYING' }).status).toBe('won');
  });

  test('Practice Bay under each ship: 5 rows (like the Bay), then 15 after Keep trying', () => {
    const s = reducer({ ...lostBay(), mode: 'practice', perSpot: true, slots: 4 }, { type: 'KEEP_TRYING' });
    expect(boardRows(s)).toBe(15);
  });
});

describe('keyboard backspace', () => {
  test('takes off the rightmost ship and skips spyglass ships', () => {
    let s = play(start(), { type: 'PICK_SHIP', ship: 1 }, { type: 'PICK_SHIP', ship: 2 }, { type: 'PICK_SHIP', ship: 3 });
    s = { ...s, locked: [null, null, 3, null] };
    s = reducer(s, { type: 'BACKSPACE' });
    expect(s.current).toEqual([1, null, 3, null]);
    s = reducer(s, { type: 'BACKSPACE' });
    expect(s.current).toEqual([null, null, 3, null]);
    expect(reducer(s, { type: 'BACKSPACE' }).current).toEqual([null, null, 3, null]);
  });
});

describe('keyboard arrows', () => {
  test('→ and ← move the chosen spot, skipping spyglass ships; a letter there replaces the ship', () => {
    let s = play(start(), { type: 'PICK_SHIP', ship: 1 }, { type: 'PICK_SHIP', ship: 2 }); // next empty spot is 2
    s = { ...s, locked: [null, null, null, null] };
    s = reducer(s, { type: 'MOVE_CURSOR', by: -1 });
    expect(s.cursor).toBe(1);
    s = reducer(s, { type: 'PICK_SHIP', ship: 4 });
    expect(s.current).toEqual([1, 4, null, null]);
    s = { ...reducer(s, { type: 'MOVE_CURSOR', by: 1 }), locked: [null, null, null, 3], current: [1, 4, null, 3] };
    expect(s.cursor).toBe(3);
    s = reducer({ ...s, cursor: 1 }, { type: 'MOVE_CURSOR', by: 1 });
    expect(s.cursor).toBe(2);
    expect(reducer(s, { type: 'MOVE_CURSOR', by: 1 }).cursor).toBe(2); // spot 3 is a spyglass ship
  });
  test('typing into a chosen spot moves the highlight one to the right; tapping does not', () => {
    const full = play(start(), ...[0, 1, 2, 3].map((ship) => ({ type: 'PICK_SHIP', ship } as Action)));
    const keyed = reducer({ ...full, cursor: 1 }, { type: 'PICK_SHIP', ship: 4, advance: true });
    expect([keyed.current, keyed.cursor]).toEqual([[0, 4, 2, 3], 2]);
    const tapped = reducer({ ...full, cursor: 1 }, { type: 'PICK_SHIP', ship: 4 });
    expect(tapped.cursor).toBe(null);
  });
  test('Backspace clears the chosen spot and keeps it chosen', () => {
    let s = play(start(), { type: 'PICK_SHIP', ship: 1 }, { type: 'PICK_SHIP', ship: 2 }, { type: 'PICK_SHIP', ship: 3 });
    s = reducer({ ...s, cursor: 0 }, { type: 'BACKSPACE' });
    expect(s.current).toEqual([null, 2, 3, null]);
    expect(s.cursor).toBe(0);
  });
});

describe('a row that found nothing', () => {
  test('greys every ship in it; rows with any anchor grey nothing', () => {
    const feedback = [{ exact: 0, near: 0 }, { exact: 1, near: 0 }];
    expect(noMatchShips({ guesses: [[1, 1, 2, 2], [3, 3, 4, 4]], feedback })).toEqual([1, 2]);
    expect(noMatchShips({ guesses: [[3, 3, 4, 4]], feedback: [{ exact: 0, near: 1 }] })).toEqual([]);
  });
});

describe('✕ flags and the tray', () => {
  const board = (guesses: Ship[][], notes: Record<string, 'exact' | 'near' | 'no'>) => ({ guesses, notes });

  test('a ship greys only when every one of it in some row has a ✕', () => {
    // coral (5) twice in row 0, one ✕: still in play ("only one coral")
    expect(flaggedOut(board([[5, 5, 1, 2]], { '0:0': 'no' }))).toEqual([]);
    expect(flaggedOut(board([[5, 5, 1, 2]], { '0:0': 'no', '0:1': 'no' }))).toEqual([5]);
  });

  test('a ● or ○ on a ship anywhere keeps it in play, whatever its ✕ flags say', () => {
    const guesses: Ship[][] = [[2, 1, 0, 4, 3], [1, 1, 2, 2, 1]];
    expect(flaggedOut(board(guesses, { '1:2': 'no' }))).toEqual([]); // row 1 has two reds, one ✕
    expect(flaggedOut(board(guesses, { '0:0': 'no' }))).toEqual([2]); // row 0's only red has a ✕
    expect(flaggedOut(board(guesses, { '0:0': 'no', '1:3': 'exact' }))).toEqual([]);
    expect(flaggedOut(board(guesses, { '0:0': 'no', '1:2': 'near' }))).toEqual([]);
  });

  test('a long press greys a ship, and brings a greyed one back (long press wins over flags)', () => {
    let s = newGame('2026-11-26', 'easy');
    s = reducer(s, { type: 'TOGGLE_OUT', ship: 3, greyed: false });
    expect([s.markedOut, s.markedIn]).toEqual([[3], []]);
    s = reducer(s, { type: 'TOGGLE_OUT', ship: 3, greyed: true });
    expect([s.markedOut, s.markedIn]).toEqual([[], [3]]);
  });

  test('Replay clears long-press marks, like the flags', () => {
    let s = newGame('2026-11-26', 'easy');
    s = reducer(s, { type: 'TOGGLE_OUT', ship: 0, greyed: false });
    s = reducer(s, { type: 'TOGGLE_OUT', ship: 1, greyed: true });
    s = reducer(s, { type: 'REPLAY' });
    expect([s.markedOut, s.markedIn]).toEqual([[], []]);
  });
});

describe('right-spot flags', () => {
  const base = (): GameState => ({ ...newGame('2026-12-30', 'hard'), guesses: [[3, 1, 4, 1, 5]], feedback: [{ exact: 1, near: 0 }] });
  test('a ● flag fills its empty spot in the row being built, and only while it is still ●', () => {
    let g = reducer(base(), { type: 'NOTE', row: 0, spot: 2 });
    g = reducer(g, { type: 'FLAG_FILL', row: 0, spot: 2 });
    expect(g.current[2]).toBe(4);
    const moved = reducer(reducer(base(), { type: 'NOTE', row: 0, spot: 2 }), { type: 'NOTE', row: 0, spot: 2 }); // on to ○
    expect(reducer(moved, { type: 'FLAG_FILL', row: 0, spot: 2 }).current[2]).toBe(null);
  });
  test('a filled spot is left alone', () => {
    let g = reducer(base(), { type: 'PICK_SHIP', ship: 0 });
    g = reducer(reducer(g, { type: 'NOTE', row: 0, spot: 0 }), { type: 'FLAG_FILL', row: 0, spot: 0 });
    expect(g.current[0]).toBe(0);
  });
  test('logging a row without the flagged ship there turns the flag steel blue for good, until cycled', () => {
    const g = reducer(base(), { type: 'NOTE', row: 0, spot: 2 });
    const logged = reducer(g, { type: 'GUESS_SCORED', guess: [0, 0, 0, 0, 0], feedback: { exact: 0, near: 0 }, status: 'playing', answer: null });
    expect(logged.notes['0:2']).toBe('moved');
    const kept = reducer(g, { type: 'GUESS_SCORED', guess: [0, 0, 4, 0, 0], feedback: { exact: 1, near: 0 }, status: 'playing', answer: null });
    expect(kept.notes['0:2']).toBe('exact');
    const cycled = [1, 2, 3].reduce((s) => reducer(s, { type: 'NOTE', row: 0, spot: 2 }), logged); // ○, ✕, off
    expect(cycled.notes['0:2']).toBeUndefined();
    expect(reducer(cycled, { type: 'NOTE', row: 0, spot: 2 }).notes['0:2']).toBe('exact');
  });
  test('a ● flag still up fills each new row; one taken down or moved does not', () => {
    let g = reducer(base(), { type: 'NOTE', row: 0, spot: 2 });
    g = reducer(g, { type: 'GUESS_SCORED', guess: [0, 0, 4, 0, 0], feedback: { exact: 1, near: 0 }, status: 'playing', answer: null, flagFill: true });
    expect(g.current[2]).toBe(4);
    const off = reducer(g, { type: 'GUESS_SCORED', guess: [0, 0, 4, 0, 0], feedback: { exact: 1, near: 0 }, status: 'playing', answer: null });
    expect(off.current[2]).toBe(null);
    const moved = reducer({ ...g, current: [0, 0, 1, 0, 0] }, { type: 'GUESS_SCORED', guess: [0, 0, 1, 0, 0], feedback: { exact: 0, near: 0 }, status: 'playing', answer: null, flagFill: true });
    expect(moved.notes['0:2']).toBe('moved');
    expect(moved.current[2]).toBe(null);
  });
});

describe('Mentor', () => {
  test('MENTOR_USED marks a practice game, once and for good; daily games are never marked', () => {
    const practice = newGame('practice-1', 'practice', [], { perSpot: false, slots: 5 });
    const marked = reducer(practice, { type: 'MENTOR_USED' });
    expect(marked.mentored).toBe(true);
    expect(reducer(marked, { type: 'MENTOR_USED' })).toBe(marked);
    expect(reducer(newGame('2027-01-01', 'hard'), { type: 'MENTOR_USED' }).mentored).toBeUndefined();
  });
  test('FILL_ROW fills the row being built, keeping spyglass-locked spots', () => {
    const g = { ...newGame('practice-1', 'practice', [], { perSpot: false, slots: 5 }), locked: [null, 4, null, null, null] as (Ship | null)[], current: [null, 4, null, null, null] as (Ship | null)[] };
    expect(reducer(g, { type: 'FILL_ROW', row: [1, 2, 3, 0, 5] }).current).toEqual([1, 4, 3, 0, 5]);
    expect(reducer(g, { type: 'FILL_ROW', row: [null, null, null, null, null] }).current).toEqual([null, 4, null, null, null]);
  });
});
