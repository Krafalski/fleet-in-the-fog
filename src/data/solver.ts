// Asking a Training helper for its next guess (rules/solver/helpers.ts), or for a row's field (rules/solver/stats.ts:
// every guess weighed, for skill and the top picks). Both weigh every fleet (up to a few seconds for a row 1 with hints),
// so the asks go to a Web Worker (data/solverWorker.ts) and the screen stays smooth. Where a worker can't start, the same
// answer is worked out here instead, just after the screen has drawn.
import { nextGuess } from '../rules/solver/helpers';
import { rowField, type Field } from '../rules/solver/stats';
import { cluesFor, isFleet } from '../rules/solver/fromGame';
import type { GameState } from '../model/game';
import type { Clue, Fleet } from '../rules/solver/fleets';
import type { Helper } from '../rules/review';

export type SolverAsk = { helper: Helper; clues: Clue[]; slots: number; dateKey: string };
type Want = 'guess' | 'field';
type Answer<W extends Want> = W extends 'guess' ? Fleet : Field;

// Answers are kept while the page is open: stepping back and forth through a review asks the same things again.
const answers = new Map<string, Fleet | Field>();
export function answer<W extends Want>(want: W, ask: SolverAsk): Answer<W> {
  const key = want + JSON.stringify(ask);
  if (!answers.has(key)) {
    answers.set(key, want === 'guess'
      ? nextGuess(ask.helper, ask.clues, ask.slots, ask.dateKey)
      : rowField(ask.helper, ask.clues, ask.slots, ask.dateKey));
  }
  return answers.get(key) as Answer<W>;
}

let worker: Worker | null | undefined; // undefined: not tried yet; null: none here
const waiting = new Map<number, (result: Fleet | Field) => void>();
let lastId = 0;

function startWorker(): Worker | null {
  try {
    const w = new Worker(new URL('./solverWorker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (event: MessageEvent<{ id: number; result: Fleet | Field }>) => {
      waiting.get(event.data.id)?.(event.data.result);
      waiting.delete(event.data.id);
    };
    return w;
  } catch {
    return null;
  }
}

function ask<W extends Want>(want: W, question: SolverAsk): Promise<Answer<W>> {
  if (worker === undefined) worker = typeof Worker === 'undefined' ? null : startWorker();
  if (!worker) return new Promise((resolve) => setTimeout(() => resolve(answer(want, question)), 0));
  const id = ++lastId;
  return new Promise((resolve) => {
    waiting.set(id, resolve as (result: Fleet | Field) => void);
    worker!.postMessage({ id, want, ask: question });
  });
}
export const askHelper = (question: SolverAsk) => ask('guess', question);
export const askField = (question: SolverAsk) => ask('field', question);

// A helper's whole game on the day's fleet, with your hints at the rows you used them: from scratch, or picking up
// after your opening rows (start). Stops when it finds the fleet; MAX_ROWS keeps a broken answer from looping.
const MAX_ROWS = 10;
export async function playGame(helper: Helper, game: GameState, start: Fleet[] = []): Promise<Fleet[]> {
  const rows = [...start];
  while (rows.length < MAX_ROWS && !(rows.length > 0 && isFleet(game, rows[rows.length - 1]))) {
    rows.push(await askHelper({ helper, clues: cluesFor(game, rows.length, rows), slots: game.guesses[0].length, dateKey: game.dateKey }));
  }
  return rows;
}

// Gets a review ready ahead of time: called when an Open Sea game ends, it asks the
// worker everything the review will ask for the pilot, in the order the review shows it (the Summary, then the rows,
// then the same opener), so opening the review finds the answers already kept. The asks match the review's exactly,
// so they share the kept answers. A few seconds of the worker's time, off the page, while the harbor plays.
export async function warmReview(game: GameState, helper: Helper = 'knuth'): Promise<void> {
  const ask = (clues: Clue[]): SolverAsk => ({ helper, clues, slots: game.guesses[0].length, dateKey: game.dateKey });
  const own = await playGame(helper, game);
  for (let row = 0; row < game.guesses.length; row++) await askField(ask(cluesFor(game, row)));
  for (let row = 0; row < own.length; row++) await askField(ask(cluesFor(game, row, own)));
  for (let row = 0; row < game.guesses.length; row++) await askHelper(ask(cluesFor(game, row)));
  await playGame(helper, game, game.guesses.slice(0, 1));
}
