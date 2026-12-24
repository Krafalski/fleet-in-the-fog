// Everything the results panel loads: the day's two games, the player's fleet progress, everyone's numbers,
// and the next day to offer. Reloads when the result has been saved (`outcome`) and after a repair.
import type { Ladder } from '../../../rules/badges';
import { useEffect, useState } from 'react';
import { api } from '../../../data/api';
import type { BaseMode, DailyMode } from '../../../model/ids';
import type { GameState } from '../../../model/game';
import type { Wins } from '../../../model/fleet';
import type { RepairStock, DayResult } from '../../../model/player';
import type { DayStats } from '../../../model/community';
import type { Outcome, RepairOffer, RepairDone } from '../../../model/views';

// The next game to play in one of the two games: today's, or a past day's from the Harbor log; null: none left.
export type NextGame = { day: string; today: boolean } | null;
export type UpNext = Record<BaseMode, NextGame>; // the Bay and the Open Sea (their morning boards)

export type ResultsProgress = {
  streak: number | null;
  badges: Record<string, string>;        // badge kind -> day earned
  looksEarned: Record<string, string>;   // 'canoe:sea' -> day earned
  looksEarnedBy: Record<string, string>; // 'canoe:sea' -> the game that earned it
  wins: Wins;
  cups: Record<string, { on: string; by: string }>; // the year's cups won (rules/cups.ts)
  repairs: RepairStock;
  offer: RepairOffer | null;
  ladder: Ladder | null;                 // where the player stands on the boat ladder (null until loaded)
};

const EMPTY: ResultsProgress = {
  streak: null, badges: {}, looksEarned: {}, looksEarnedBy: {}, wins: { bay: 0, sea: 0 },
  cups: {}, repairs: { ones: 0, threes: 0 }, offer: null, ladder: null,
};

export function useResultsData(state: GameState, outcome: Outcome | null, today: string) {
  // Up next, for each game (Karo, Dec 24): today's, if it isn't played yet; else the oldest past day not played yet
  // (from the Harbor log); else none left. Worked out once the game is over.
  const [next, setNext] = useState<UpNext | null>(null);
  useEffect(() => {
    if (state.status !== 'won' && state.status !== 'lost') return;
    let live = true;
    const isThis = (d: string, m: DailyMode) => d === state.dateKey && m === state.mode;
    (async () => {
      const todays = await api.loadDay(today);
      const upFor = async (m: BaseMode): Promise<NextGame> => {
        if (!todays[m] && !isThis(today, m)) return { day: today, today: true };
        const past = await api.nextUnplayed(m, today);
        return past && !isThis(past, m) ? { day: past, today: false } : null;
      };
      const both: UpNext = { easy: await upFor('easy'), hard: await upFor('hard') };
      if (live) setNext(both);
    })();
    return () => { live = false; };
  }, [state.status, state.mode, state.dateKey, today, outcome]);

  const [day, setDay] = useState<Record<DailyMode, DayResult | undefined> | null>(null);
  const [progress, setProgress] = useState<ResultsProgress>(EMPTY);
  const [everyone, setEveryone] = useState<DayStats | null>(null);
  // How many wins each score has brought, both games together (this one included once it's saved).
  const [sightings, setSightings] = useState<Record<number, number> | null>(null);
  const [repairsUsed, setRepairsUsed] = useState(0); // goes up after a repair, so the numbers reload
  const [repairDone, setRepairDone] = useState<RepairDone | null>(null);

  // `outcome` is in the list so the numbers reload once the result has been saved.
  useEffect(() => {
    let cancelled = false;
    api.loadDay(state.dateKey).then((d) => { if (!cancelled) setDay(d); });
    api.loadProgress(today).then((p) => {
      if (cancelled) return;
      setProgress({ streak: p.streak, badges: p.badges, looksEarned: p.looksEarned, looksEarnedBy: p.looksEarnedBy,
        wins: p.wins, cups: p.cups, repairs: p.repairs, offer: p.repairOffer, ladder: p.ladder });
    });
    api.loadDayStats(state.dateKey, state.mode).then((s) => { if (!cancelled) setEveryone(s); });
    api.loadStats().then((s) => {
      if (cancelled) return;
      const both: Record<number, number> = {};
      for (const m of ['easy', 'hard'] as const) for (const [k, n] of Object.entries(s.sightings[m])) both[+k] = (both[+k] ?? 0) + n;
      setSightings(both);
    });
    return () => { cancelled = true; };
  }, [state.dateKey, state.mode, today, outcome, repairsUsed]);

  // Mend the streak. The mended number arrives with repairDone, so the card never shows the old one.
  async function repairStreak() {
    const got = await api.useRepair(today);
    const p = await api.loadProgress(today);
    setProgress((old) => ({ ...old, streak: p.streak }));
    setRepairDone({ streak: p.streak, boats: got.newBadges });
    setRepairsUsed((n) => n + 1);
  }

  return { next, day, progress, everyone, sightings, repairDone, repairStreak };
}
