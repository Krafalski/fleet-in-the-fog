// Everything the fleet screen shows, loaded together: the player's progress (boats, looks, streak, sightings,
// stores) and the averages. Reloads after a streak repair. Until it arrives, everything shows as not yet found.
import { useEffect, useState } from 'react';
import { EXTRA_KINDS, api } from '../../../data/api';
import { noteWins } from '../../../data/tips';
import type { BoatLook } from '../../../model/fleet';
import type { Progress, RepairDone, Stats } from '../../../model/views';
import { sightingOf } from '../../../rules/progress';

const NO_STATS: Stats = {
  you: { easy: { average: null, hints: null, score: null, solved: 0 }, hard: { average: null, hints: null, score: null, solved: 0 } },
  everyone: { easy: null, hard: null },
  sightings: { easy: {}, hard: {} },
};
export const NO_PROGRESS: Progress = {
  streak: 0, badges: {}, looksEarned: {}, looksEarnedBy: {}, wins: { bay: 0, sea: 0 }, trophy: null,
  albatross: null, albatrossCount: 0, nautilus: null, nautilusCount: 0, compass: null, silverCompass: null,
  crab: null, crabCount: 0, hermit: null, hermitCount: 0,
  extras: Object.fromEntries(EXTRA_KINDS.map((k) => [k, { first: null, count: 0 }])) as Progress['extras'],
  goldenSpyglasses: 0, looks: {}, repairs: { ones: 0, threes: 0 }, nextRepairIn: 0, repairFound: false, repairsDone: false, bestStreak: 0, repairOffer: null,
  ladder: { wins: { bay: 0, sea: 0 }, streak: 0, daysPlayed: 0, earned: {}, base: { bay: 0, sea: 0 } },
};

export function useFleetData(today: string) {
  const [progress, setProgress] = useState<Progress>(NO_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [stats, setStats] = useState<Stats>(NO_STATS);
  const [repairsUsed, setRepairsUsed] = useState(0); // goes up after a repair, so everything reloads
  // The animals sighted today, Bay and Open Sea (a win brings one): their counts glow on the fleet screen.
  const [todaySighted, setTodaySighted] = useState<{ easy?: string; hard?: string }>({});

  useEffect(() => {
    let cancelled = false;
    api.loadProgress(today).then((p) => { if (!cancelled) { setProgress(p); setLoaded(true); } });
    api.loadDay(today).then((day) => {
      if (cancelled) return;
      setTodaySighted({ easy: sightingOf(day.easy), hard: sightingOf(day.hard) });
    });
    api.loadStats().then((s) => {
      // Counting wins here is what lets the descriptions step aside after the first few wins.
      if (!cancelled) { setStats(s); noteWins(s.you.easy.solved + s.you.hard.solved); }
    });
    return () => { cancelled = true; };
  }, [today, repairsUsed]);

  // Right after a repair: the mended streak and any boats it earned, for the card to say so.
  const [repairDone, setRepairDone] = useState<RepairDone | null>(null);
  async function repairStreak() {
    const got = await api.useRepair(today);
    setRepairDone({ streak: got.streak, boats: got.newBadges });
    setRepairsUsed((n) => n + 1);
  }
  // Which look a boat sails in, remembered.
  function chooseLook(kind: string, look: BoatLook) {
    setProgress((p) => ({ ...p, looks: { ...p.looks, [kind]: look } }));
    api.saveBoatLook(kind, look);
  }
  // Reading How to build your fleet found the gold compass.
  const foundCompass = () => setProgress((p) => ({ ...p, compass: today }));

  return { progress, loaded, stats, todaySighted, repairStreak, repairDone, chooseLook, foundCompass };
}
