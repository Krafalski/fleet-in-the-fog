// The harbor's cast for a finished daily game on the results screen (rules/harbor.ts), from what the results panel
// already loads plus the few facts only the harbor needs (api.loadHarborFacts). null until those have loaded.
import { useEffect, useState } from 'react';
import { api } from '../../data/api';
import { sightingBucket } from '../../rules/sightings';
import { baseOf } from '../../rules/game';
import { harborScene, type HarborCast } from '../../rules/harbor';
import { nextBoatCard } from '../../rules/boatCards';
import { trackFor } from '../../rules/badges';
import type { DailyMode } from '../../model/ids';
import type { GameState } from '../../model/game';
import type { HarborExtras } from '../../model/gameApi';
import type { ResultsProgress } from '../game/results/useResultsData';

type Input = {
  state: GameState;
  won: boolean;
  points: number;                              // the score that counts
  progress: ResultsProgress;
  sightings: Record<number, number> | null;    // wins per score, both games (this one included once saved)
  today: string;
  reload: unknown;                             // changes when the result has been saved, so the facts reload
};

export function useHarborCast({ state, won, points, progress, sightings, today, reload }: Input): HarborCast | null {
  const mode = state.mode as DailyMode;
  const [extras, setExtras] = useState<HarborExtras | null>(null);
  useEffect(() => {
    let live = true;
    api.loadHarborFacts?.(mode, today).then((x) => { if (live) setExtras(x); });
    return () => { live = false; };
  }, [mode, today, reload]);
  if (!extras) return null;
  return harborScene({
    game: `${state.dateKey}:${mode}`, mode, today, won, score: points,
    sighted: sightings?.[sightingBucket(points, baseOf(mode))] ?? 1,
    answer: state.answer ?? [],
    looksEarned: progress.looksEarned, looksEarnedBy: progress.looksEarnedBy,
    sightings: extras.sightings, repairedToday: extras.repairedToday, logWins: extras.logWins,
    streak: progress.streak ?? 0, daysPlayed: progress.ladder?.daysPlayed ?? 0, cups: progress.cups,
    nextToGo: nextBoatCard(trackFor(mode), progress.looksEarned, progress.ladder)?.toGo ?? null,
  });
}
