// How many hints a finished game used, on one row or in all: for the hint slots at the end of each row (the review
// boards and the finished board) and the Hints line on the review's Summary. Pure.
import type { GameState } from '../model/game';
import { hintsOf } from './solver/fromGame';

export type HintCount = { lookouts: number; spyglasses: number };

const countOf = (uses: ReturnType<typeof hintsOf>): HintCount => ({
  lookouts: uses.filter((h) => h.kind === 'out').length,
  spyglasses: uses.filter((h) => h.kind === 'pinned').length,
});

// The hints used while a row was being built (0-based), so before it was logged.
export const hintsAt = (game: GameState, row: number): HintCount => countOf(hintsOf(game).filter((h) => h.row === row));
export const hintsInAll = (game: GameState): HintCount => countOf(hintsOf(game));
export const anyHints = (c: HintCount) => c.lookouts + c.spyglasses > 0;

// "a Lookout", "3 Lookouts", "a spyglass", "a Lookout and 3 spyglasses"; '' for none.
const LOOKOUT = ['Lookout', 'Lookouts'], SPYGLASS = ['spyglass', 'spyglasses'];
const many = (n: number, [one, more]: string[], a: boolean) => (n === 1 ? `${a ? 'a' : '1'} ${one}` : `${n} ${more}`);
const listed = ({ lookouts, spyglasses }: HintCount, a: boolean) =>
  [lookouts ? many(lookouts, LOOKOUT, a) : '', spyglasses ? many(spyglasses, SPYGLASS, a) : ''].filter(Boolean);

export const hintWords = (c: HintCount) => listed(c, true).join(' and ');

// The pop-up on a row's hint slot: "You used 3 spyglasses on this row."
export const hintNote = (c: HintCount) => `You used ${hintWords(c)} on this row.`;

// The Summary line: "Hints: 1 Lookout, 3 spyglasses", or "Hints: none".
export const hintsLine = (c: HintCount) => `Hints: ${listed(c, false).join(', ') || 'none'}`;
