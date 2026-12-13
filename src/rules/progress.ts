// Everything worked out from a player's saved facts: streak, wins, repairs in hand, golden Spyglasses left, the boats
// and looks they've reached, and the views the screens show (Progress, Stats). Pure functions: no saving, no clock,
// no page. The save code (data/) reads a PlayerRecord, then asks these what it means.
import { BADGES, STEPS, computeStreak, stepKey, stepsReady, trackFor } from './badges';
import { GOLDEN_PER_BOAT, MODE_LIST, gameScore } from './game';
import { daysCovered, daysToNextRepair, findGap, pickRepairs, repairsEarned } from './repairs';
import { creatureForScore } from './creatures';
import type { CreatureKind, ExtraKind } from '../model/ids';
import type { Wins } from '../model/fleet';
import type { DayResult, PlayerRecord, RepairStock, Sighting, SightingKind } from '../model/player';
import type { Progress, RepairOffer, Stats } from '../model/views';

export const MOST_GUESSES_TRACKED = 8; // the highest score with its own creature (the seal)
export const ARCHIVE_WINS_NEEDED = 5;   // past-day wins in one game for the starfish (Bay) or sand dollar (Open Sea)
export const EXTRA_KINDS: ExtraKind[] = ['barnacle', 'starfish', 'sanddollar', 'lobster', 'bluelobster', 'walrus', 'pinkwalrus'];
export const SIGHTING_KINDS: SightingKind[] = ['albatross', 'nautilus', 'crab', 'hermit', ...EXTRA_KINDS];

// A saved result's score. Results saved before hints were recorded count as 0 hints.
// The animal a day's game brought: a win sights the creature for its score; a loss (or no game) brings none.
export const sightingOf = (r: DayResult | undefined): CreatureKind | undefined =>
  r && r.status === 'won' ? creatureForScore(resultScore(r)) : undefined;

export const resultScore = (r: DayResult) => gameScore(r.guesses, r.hints ?? 0, r.spyglassPoints ?? 0);

export const emptyRecord = (): PlayerRecord => ({
  results: {}, boats: {}, looks: {}, admiral: null,
  sightings: Object.fromEntries(SIGHTING_KINDS.map((k) => [k, []])) as unknown as PlayerRecord['sightings'],
  repairs: [], golden: [], finds: { gold: null, silver: null }, sailsIn: {}, added: { ones: 0, threes: 0, spyglasses: 0 },
});

// ---------- streak and wins ----------

// Days that count toward the streak: either puzzle solved on the day itself.
export function solvedDays(results: Record<string, DayResult>): Set<string> {
  return new Set(Object.values(results).filter((r) => r.status === 'won' && r.playedOn === r.dateKey).map((r) => r.dateKey));
}
export const mendedDays = (record: PlayerRecord) => new Set(record.repairs.flatMap((r) => r.days));

export function streakOf(record: PlayerRecord, today: string): number {
  return computeStreak(solvedDays(record.results), today, mendedDays(record));
}

// Same-day daily wins in each game, counted forever (they never reset when a streak breaks).
export function winsOf(results: Record<string, DayResult>): Wins {
  const wins: Wins = { bay: 0, sea: 0 };
  for (const r of Object.values(results)) if (r.status === 'won' && r.playedOn === r.dateKey) wins[trackFor(r.mode)]++;
  return wins;
}

// ---------- stores ----------

// Repairs in hand, how long until the next one, and whether a broken streak can be mended right now.
// `bonus`: extra repairs every test game starts with (dev only; 0 in real games).
export function repairState(record: PlayerRecord, today: string, bonus: RepairStock = { ones: 0, threes: 0 }) {
  const { results } = record;
  // Any puzzle finished on its own day counts as a day played, win or lose.
  const daysPlayed = new Set(Object.values(results).filter((r) => r.playedOn === r.dateKey).map((r) => r.dateKey)).size;
  const earned = repairsEarned(daysPlayed);
  const used = record.repairs.reduce((sum, r) => ({ ones: sum.ones + r.cost.ones, threes: sum.threes + r.cost.threes }), { ones: 0, threes: 0 });
  const repairs: RepairStock = {
    ones: earned.ones + bonus.ones + record.added.ones - used.ones,
    threes: earned.threes + bonus.threes + record.added.threes - used.threes,
  };
  const solved = solvedDays(results);
  const mended = mendedDays(record);
  const gap = findGap(solved, mended, today, daysCovered(repairs));
  const cost = gap ? pickRepairs(gap.length, repairs) : null;
  const offer: RepairOffer | null = gap && cost
    ? { missedDays: gap.length, cost, streakAfter: computeStreak(solved, today, new Set([...mended, ...gap])) }
    : null;
  // Found once = ever had one (earned, given, or already used), so it stays found after the last is spent.
  const everFound = earned.ones + earned.threes + bonus.ones + bonus.threes + record.added.ones + record.added.threes > 0;
  return { repairs, nextRepairIn: daysToNextRepair(daysPlayed), offer, gap, everFound };
}

// Golden Spyglasses: 2 with every streak boat (not the mystery boat), plus any added for testing, minus those used.
export function goldenLeft(record: PlayerRecord): number {
  const boats = BADGES.filter((b) => b.days !== null && record.boats[b.kind]).length;
  return Math.max(0, boats * GOLDEN_PER_BOAT + record.added.spyglasses - record.golden.length);
}

// ---------- boats and looks ----------

export type Awards = {
  looks: string[];     // StepKeys reached now, not saved yet
  boats: string[];     // boats that come with them (a boat's first look brings the boat), plus `extra`; biggest last
  admiral: boolean;    // every boat in all four looks, for the first time
  record: PlayerRecord; // the record with these added (dated `today`, earned by `by`)
};

// Every boat look the player's wins and streak have reached but they don't have yet, plus `extra` boats (the ghost
// ships). Works out what to award; saving it is up to the caller.
export function awardsDue(record: PlayerRecord, streak: number, today: string, extra: string[] = [], by = ''): Awards {
  const looks = { ...record.looks };
  const boats = { ...record.boats };
  const newLooks: string[] = [];
  const newBoats: string[] = [];
  for (const step of stepsReady(winsOf(record.results), streak)) {
    const key = stepKey(step);
    if (looks[key]) continue;
    looks[key] = { on: today, by };
    newLooks.push(key);
    if (!boats[step.kind]) { boats[step.kind] = today; newBoats.push(step.kind); }
  }
  for (const kind of extra) if (!boats[kind]) { boats[kind] = today; newBoats.push(kind); }
  const admiral = !record.admiral && STEPS.every((st) => looks[stepKey(st)]);
  // Ladder order, so the biggest one comes last.
  newBoats.sort((a, b) => BADGES.findIndex((x) => x.kind === a) - BADGES.findIndex((x) => x.kind === b));
  return { looks: newLooks, boats: newBoats, admiral, record: { ...record, looks, boats, admiral: admiral ? today : record.admiral } };
}

// ---------- sightings ----------

// The first day and how many, for one kind.
export function sightingSummary(list: Sighting[]): { first: string | null; count: number } {
  return { first: list.length ? list.map((s) => s.on).sort()[0] : null, count: list.length };
}

// ---------- the views ----------

// The fleet screen's numbers. Loading never saves: looks already reached but not saved yet (a boat added in an update,
// say) are shown as earned today, and saved with the next recorded game.
export function progressOf(saved: PlayerRecord, today: string, bonus?: RepairStock): Progress {
  const streak = streakOf(saved, today);
  const record = awardsDue(saved, streak, today).record;
  const { repairs, nextRepairIn, offer, everFound: repairFound } = repairState(record, today, bonus);
  const s = record.sightings;
  const sum = (k: SightingKind) => sightingSummary(s[k]);
  return {
    streak,
    badges: { ...record.boats },
    looksEarned: Object.fromEntries(Object.entries(record.looks).map(([k, v]) => [k, v.on])),
    looksEarnedBy: Object.fromEntries(Object.entries(record.looks).map(([k, v]) => [k, v.by])),
    wins: winsOf(record.results),
    trophy: record.admiral,
    albatross: sum('albatross').first, albatrossCount: sum('albatross').count,
    nautilus: sum('nautilus').first, nautilusCount: sum('nautilus').count,
    compass: record.finds.gold,
    silverCompass: record.finds.silver,
    crab: sum('crab').first, crabCount: sum('crab').count,
    hermit: sum('hermit').first, hermitCount: sum('hermit').count,
    extras: Object.fromEntries(EXTRA_KINDS.map((kind) => [kind, sum(kind)])) as Progress['extras'],
    goldenSpyglasses: goldenLeft(record),
    looks: { ...record.sailsIn },
    repairs,
    nextRepairIn,
    repairFound,
    repairOffer: offer,
  };
}

// Averages and creature sightings for the fleet screen. Everyone's numbers need the server.
export function statsOf(record: PlayerRecord): Stats {
  const results = Object.values(record.results);
  const stats: Stats = {
    you: { easy: { average: null, hints: null, score: null, solved: 0 }, hard: { average: null, hints: null, score: null, solved: 0 } },
    everyone: { easy: null, hard: null },
    sightings: { easy: {}, hard: {} },
  };
  for (const mode of MODE_LIST) {
    const solved = results.filter((r) => r.mode === mode && r.status === 'won');
    if (solved.length) {
      const sum = solved.reduce((total, r) => total + r.guesses, 0);
      // Hints = everything that helped: Lookouts (+1 each) and spyglass points (+2 for a paid one).
      const hints = solved.reduce((total, r) => total + (r.hints ?? 0) + (r.spyglassPoints ?? 0), 0);
      const scores = solved.reduce((total, r) => total + resultScore(r), 0);
      const n = solved.length;
      stats.you[mode] = { average: sum / n, hints: hints / n, score: scores / n, solved: n };
    }
    stats.you[mode].played = results.filter((r) => r.mode === mode && (r.status === 'won' || r.status === 'lost')).length;
    for (const r of solved) {
      const bucket = Math.min(resultScore(r), MOST_GUESSES_TRACKED);
      stats.sightings[mode][bucket] = (stats.sightings[mode][bucket] ?? 0) + 1;
    }
  }
  return stats;
}
