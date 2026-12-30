// The helper's board on a row step, the way WordleBot shows it: your rows so far, copied, then its own pick for the
// row after, so the two boards line up row by row. Once a pick of its own would have been the fleet, its board stops
// there. Pure: the picks come in from the worker (pickFor returns null while one is worked out).
import { fitsClues, type ReviewRow } from './solver/fromGame';
import type { GameState } from '../model/game';

export type HelperBoard = {
  rows: ReviewRow[];   // your rows (copies), then the helper's pick (its ships null while it thinks)
  copies: number;      // how many of rows are copies of yours
  line: string | null; // what the pick is, under it; null while it thinks
  foundAt: number | null; // the row (0-based) its pick was the fleet, when that's this step or earlier
};

const count = (n: number) => n.toLocaleString('en-US');

export function helperBoard(game: GameState, yours: ReviewRow[], step: number, pickFor: (row: number) => ReviewRow | null, name: string): HelperBoard {
  const slots = game.guesses[0].length;
  const isFleet = (r: ReviewRow | null) => r?.feedback?.exact === slots;
  // Its first pick that is the fleet, up to this step, ends its board there.
  for (let row = 0; row <= step; row++) {
    if (isFleet(pickFor(row))) return { rows: [...yours.slice(0, row), pickFor(row)!], copies: row, line: `${name} would have found it on row ${row + 1}.`, foundAt: row };
  }
  const next = step + 1;
  const copies = yours.slice(0, next);
  // Your last row found the fleet: there's no row after it.
  if (next >= game.guesses.length && game.status === 'won') return { rows: copies, copies: next, line: null, foundAt: null };
  const pick = pickFor(next);
  const rows = [...copies, pick ?? { ships: null, feedback: null, after: null }];
  if (!pick?.ships) return { rows, copies: next, line: null, foundAt: null };
  const left = yours[step].after?.left ?? 0;
  // How far it would narrow them: the information a row reveals, even when it can't be the fleet.
  const after = pick.after?.left ?? 0;
  const narrow = `narrow the ${count(left)} fleets left to ${count(after)}`;
  const line = isFleet(pick) ? `${name}'s next row: the fleet.`
    : fitsClues(game, next, pick.ships) ? `${name}'s next row could be the fleet, a 1 in ${count(left)} chance. If not, it would ${narrow}.`
      : `${name}'s next row can't be the fleet: it's a row to learn more. It would ${narrow}.`;
  return { rows, copies: next, line, foundAt: null };
}
