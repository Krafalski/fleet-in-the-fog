// Training's link to a saved game: the clues you had before each row (your rows and your hints). Pure.
// The helpers pick up from these, so they know what you knew, hints included, from the row you got them.
import type { Feedback, GameState, HintUse } from '../../model/game';
import { knowledgeOf, type Knowledge } from './knowledge';
import { rowScore, type Field, type RowScore } from './stats';
import { slotsOf } from '../reducer';
import { allFleets, fleetsLeft, type Clue, type Fleet } from './fleets';
import { puzzleForDate, score } from '../game';

// When each hint came. Games saved before hints kept their row count them only before the last row: the latest they
// could have come, so the review never claims you knew something sooner than you did.
export function hintsOf(game: GameState): HintUse[] {
  if (game.hintLog) return game.hintLog;
  const row = Math.max(0, game.guesses.length - 1);
  const out: HintUse[] = game.ruledOut.map((ship) => ({ kind: 'out', ship, row }));
  const pinned: HintUse[] = (game.locked ?? []).flatMap((ship, spot) => (ship === null ? [] : [{ kind: 'pinned', spot, ship, row }]));
  return [...out, ...pinned];
}

// True when the hints' rows are only a guess (an older save), so the review can say so.
export const hintRowsGuessed = (game: GameState) => !game.hintLog && hintsOf(game).length > 0;

// The clues in hand before row `before` (0-based) of a game: its rows before that one, and every hint you'd used by
// then. rows: your rows by default, or a helper's own game (it gets your hints at the same rows, to stay fair).
export function cluesFor(game: GameState, before: number, rows: Fleet[] = game.guesses): Clue[] {
  const hints: Clue[] = hintsOf(game).filter((h) => h.row <= before)
    .map((h) => (h.kind === 'out' ? { kind: 'out', ship: h.ship } : { kind: 'pinned', spot: h.spot, ship: h.ship }));
  return [...hints, ...rows.slice(0, before).map((guess) => rowClue(game, guess))];
}
export const cluesBefore = (game: GameState, row: number) => cluesFor(game, row);

// Steps to find the fleet: rows played plus hints used, one step each (a Lookout or a spyglass is a shortcut to a
// row's worth of clues). rows: your rows by default, or how many a helper's own game took; a helper gets your hints
// at the same rows, so it counts the ones used before its last row.
export const stepsOf = (game: GameState, rows = game.guesses.length): number =>
  rows + hintsOf(game).filter((h) => h.row < rows).length;

// A row as a clue: the guess and its marks against the day's fleet.
const rowClue = (game: GameState, guess: Fleet): Clue => ({ kind: 'row', guess, feedback: score(guess, fleetOf(game)) });

// The day's fleet: the one saved with the finished game, or worked out from the date.
export function fleetOf(game: GameState): Fleet {
  return game.answer ?? puzzleForDate(game.dateKey, game.mode).code;
}

// The fleets that still fit after a row: the clues before it, plus that row. guess: the row's guess (your row by
// default, or the helper's pick for it); rows: the game it's in (yours by default). Hints used after the row count
// toward the next one.
export function fleetsAfter(game: GameState, row: number, guess: Fleet = game.guesses[row], rows: Fleet[] = game.guesses): Fleet[] {
  return fleetsLeft([...cluesFor(game, row, rows), rowClue(game, guess)], allFleets(guess.length));
}

// True when a guess could still be the fleet before a row: it fits every clue so far.
export const fitsClues = (game: GameState, row: number, guess: Fleet) =>
  fleetsLeft(cluesFor(game, row), allFleets(guess.length)).some((f) => f.every((ship, i) => ship === guess[i]));

// True when a guess is the day's fleet: a game played by a helper ends there.
export const isFleet = (game: GameState, guess: Fleet) => guess.every((ship, i) => ship === fleetOf(game)[i]);

// A row as the review shows it: its ships, their marks, and what it left (how many fleets still fit, and what they all
// agree on). A helper's row with no ships yet is still being worked out.
export type After = { left: number; known: Knowledge };
export type ReviewRow = { ships: Fleet | null; feedback: Feedback | null; after: After | null };

// One row of a game: your row by default, or a helper's (guess), in its own game (rows) or picking up from your clues.
export function reviewRow(game: GameState, row: number, guess: Fleet = game.guesses[row], rows?: Fleet[]): ReviewRow {
  const fleets = fleetsAfter(game, row, guess, rows);
  return { ships: guess, feedback: score(guess, fleetOf(game)), after: { left: fleets.length, known: knowledgeOf(fleets, slotsOf(game)) } };
}
// A whole game's rows (yours by default).
export const reviewRows = (game: GameState, rows: Fleet[] = game.guesses) =>
  rows.map((guess, row) => reviewRow(game, row, guess, rows));
export const emptyRows = (n: number): ReviewRow[] => Array.from({ length: n }, () => ({ ships: null, feedback: null, after: null }));

// A row's numbers (skill, luck and the rest), against the fleets left before it. guess and rows as in fleetsAfter.
export function scoreRow(game: GameState, row: number, field: Field, guess: Fleet = game.guesses[row], rows: Fleet[] = game.guesses): RowScore {
  return rowScore(guess, fleetsLeft(cluesFor(game, row, rows), allFleets(guess.length)), field, fleetOf(game));
}
