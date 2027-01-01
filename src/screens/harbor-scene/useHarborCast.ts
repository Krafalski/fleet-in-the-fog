// The harbor's cast for a finished daily game on the results screen (rules/harbor.ts), from what the results panel
// already loads plus the few facts only the harbor needs (api.loadHarborFacts). null until those have loaded.
import { useEffect, useState } from 'react';
import { api } from '../../data/api';
import { sightingBucket } from '../../rules/sightings';
import { baseOf } from '../../rules/game';
import { harborScene, type HarborCast, type Review } from '../../rules/harbor';
import { HELPERS, canReview } from '../../rules/review';
import { treasuresFor } from '../../rules/treasures';
import { stepsOf } from '../../rules/solver/fromGame';
import { playGame, warmReview } from '../../data/solver';
import { loadChest } from '../../data/chest';
import { nextBoatCard, type NextBoatCard } from '../../rules/boatCards';
import type { NextBuoy } from '../../rules/harbor';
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
  const review = useReview(state);
  const cast: HarborCast | null = extras && harborScene({
    game: `${state.dateKey}:${mode}`, mode, today, won, score: points,
    sighted: sightings?.[sightingBucket(points, baseOf(mode))] ?? 1,
    answer: state.answer ?? [],
    looksEarned: progress.looksEarned, looksEarnedBy: progress.looksEarnedBy,
    sightings: extras.sightings, repairedToday: extras.repairedToday, logWins: extras.logWins,
    streak: progress.streak ?? 0, daysPlayed: progress.ladder?.daysPlayed ?? 0, cups: progress.cups,
    nextBuoy: buoyOf(nextBoatCard(trackFor(mode), progress.looksEarned, progress.ladder)),
    guesses: state.guesses.length, review,
  });
  // When the orca comes, she's saved as a sighting too (once a game), for Your fleet's Rare sightings.
  const orca = cast?.kind === 'win' && !!cast.orca;
  useEffect(() => { if (orca) api.sightOrca?.(state, today); }, [orca, state, today]);
  return cast || null;
}

// Training's side of an Open Sea harbor, once the fleet is shown: Knuth plays the same fleet (in the worker, so the
// harbor never waits), which brings the orca, and the diver's note names any treasure not yet collected. Then the
// worker gets the rest of the review ready, so it opens with everything in place.
function useReview(state: GameState): Review | null {
  const reviewable = canReview(state.mode) && (state.status === 'won' || (state.status === 'lost' && state.revealed));
  const [done, setDone] = useState<{ game: GameState; review: Review } | null>(null);
  useEffect(() => {
    if (!reviewable) return;
    let live = true;
    Promise.all(HELPERS.map((h) => playGame(h.id, state))).then((games) => {
      if (!live) return;
      const steps = Object.fromEntries(HELPERS.map((h, i) => [h.id, games[i].length]));
      const collected = !!loadChest()[`${state.dateKey}:${state.mode}`];
      const review = { knuth: stepsOf(state, steps.knuth), you: stepsOf(state), treasure: collected ? [] : treasuresFor(state, steps) };
      setDone({ game: state, review });
      warmReview(state);
    });
    return () => { live = false; };
  }, [reviewable, state]);
  if (!reviewable) return null;
  return done?.game === state ? done.review : { knuth: null, treasure: [] };
}

// The next boat card's count, as the harbor's buoy (null: nothing to count).
function buoyOf(card: NextBoatCard | null): NextBuoy | null {
  return card && card.toGo !== null && card.counts ? { toGo: card.toGo, counts: card.counts } : null;
}
