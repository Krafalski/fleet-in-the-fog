// The helper's rows, from the worker (data/solver.ts), requested as each step needs them: its pick at every row up to
// the one after the one shown (from your clues: the last is its next row), and its whole games (from your opener, or from scratch). Each row's numbers are
// worked out once, when it arrives. Answers that come back after you've stepped on are still kept, so stepping back
// shows them at once.
import { useEffect, useState } from 'react';
import { askHelper, playGame } from '../../../data/solver';
import { cluesBefore, reviewRow, reviewRows, type ReviewRow } from '../../../rules/solver/fromGame';
import type { Helper, ReviewStep } from '../../../rules/review';
import type { GameState } from '../../../model/game';

// The helper's whole games: 'opener' picks up after your row 1; 'own' plays from scratch (Summary, Our solutions).
export type HelperGame = 'opener' | 'own';

export type HelperRows = {
  pickFor: (row: number) => ReviewRow | null;      // its row from your clues, or null while it thinks
  gameOf: (kind: HelperGame) => ReviewRow[] | null; // its whole game, or null while it plays
};

// The whole game a step shows, if any.
export const gameShownBy = (step: ReviewStep | undefined): HelperGame | null =>
  step?.kind === 'opener' ? 'opener' : step?.kind === 'solutions' || step?.kind === 'summary' ? 'own' : null;

export function useHelperRows(game: GameState | null | undefined, key: string, helper: Helper, shown: ReviewStep | undefined): HelperRows {
  const [picks, setPicks] = useState<Record<string, ReviewRow>>({});
  const [games, setGames] = useState<Record<string, ReviewRow[]>>({});
  // Up to the row after the one shown, unless the one shown found the fleet (nothing comes after a win).
  const lastRow = shown?.kind !== 'row' ? -1
    : shown.row === (game?.guesses.length ?? 0) - 1 && game?.status === 'won' ? shown.row : shown.row + 1;
  useEffect(() => {
    if (!game) return;
    for (let row = 0; row <= lastRow; row++) {
      const id = `${key}:${helper}:${row}`;
      askHelper({ helper, clues: cluesBefore(game, row), slots: game.guesses[0].length, dateKey: game.dateKey })
        .then((pick) => setPicks((old) => (old[id] ? old : { ...old, [id]: reviewRow(game, row, pick) })));
    }
  }, [game, key, helper, lastRow]);
  const wanted = gameShownBy(shown);
  useEffect(() => {
    if (!game || !wanted) return;
    const id = `${key}:${helper}:${wanted}`;
    playGame(helper, game, wanted === 'opener' ? game.guesses.slice(0, 1) : [])
      .then((rows) => setGames((old) => (old[id] ? old : { ...old, [id]: reviewRows(game, rows) })));
  }, [game, key, helper, wanted]);
  return {
    pickFor: (row) => picks[`${key}:${helper}:${row}`] ?? null,
    gameOf: (kind) => games[`${key}:${helper}:${kind}`] ?? null,
  };
}
