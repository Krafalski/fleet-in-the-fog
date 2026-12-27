// The review's state: the saved game, the steps, which step is showing, and which helper you're comparing with. The
// helper's rows, each row's numbers and the treasures come from their own hooks; this puts them together for the screen.
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../../data/api';
import { reviewRows, type ReviewRow } from '../../../rules/solver/fromGame';
import { reviewSteps } from '../../../rules/review';
import type { Helper, ReviewBoard, ReviewStep } from '../../../rules/review';
import type { GameState } from '../../../model/game';
import { useHelperRows, type HelperRows } from './useHelperRows';
import { useRowScores, type ScoreFor } from './useRowScores';
import { useTreasures, type Treasures } from './useTreasures';

export type { HelperGame } from './useHelperRows';
export type { Who } from './useRowScores';

export type Training =
  | { status: 'loading' }
  | { status: 'missing' } // not finished, or not saved on this device
  | ({
      status: 'ready'; game: GameState; steps: ReviewStep[]; at: number; goTo: (at: number) => void;
      helper: Helper; setHelper: (helper: Helper) => void;
      yours: ReviewRow[]; // your rows
      scoreFor: ScoreFor;
    } & HelperRows & Treasures);

// Where you left the most recent review, while the page is open: reopening that game picks up at
// the same step; any other game starts at Summary, so a review from days ago never opens halfway through.
let lastStep: { key: string; at: number } | null = null;

export function useTraining(board: ReviewBoard): Training {
  const key = `${board.dateKey}:${board.mode}`;
  const [game, setGame] = useState<GameState | null | undefined>(undefined);
  const [at, setAt] = useState(() => (lastStep?.key === key ? lastStep.at : 0));
  const [helper, setHelper] = useState<Helper>('knuth');
  useEffect(() => {
    let live = true;
    api.loadGame(board.dateKey, board.mode).then((g) => { if (live) setGame(g.status === 'playing' ? null : g); });
    return () => { live = false; };
  }, [board.dateKey, board.mode]);

  const yours = useMemo(() => (game ? reviewRows(game) : []), [game]);
  const steps = useMemo(() => (game ? reviewSteps(game.guesses.length) : []), [game]);
  const shown = steps[Math.min(at, steps.length - 1)];
  const helperRows = useHelperRows(game, key, helper, shown);
  const scoreFor = useRowScores(game, key, helper, shown, helperRows);
  const treasures = useTreasures(game, key);

  if (game === undefined) return { status: 'loading' };
  if (game === null) return { status: 'missing' };
  const goTo = (next: number) => {
    const step = Math.max(0, Math.min(steps.length - 1, next));
    lastStep = { key, at: step };
    setAt(step);
  };
  return { status: 'ready', game, steps, at: Math.min(at, steps.length - 1), goTo, helper, setHelper, yours, scoreFor, ...helperRows, ...treasures };
}
