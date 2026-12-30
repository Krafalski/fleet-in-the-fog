// Everything worked out from a player's saved facts: streak, wins, repairs in hand, golden Spyglasses left, the boats
// and looks they've reached, and the views the screens show (Progress, Stats). Pure functions: no saving, no clock,
// no page. The save code (data/) reads a PlayerRecord, then asks these what it means.
import { BADGES, STEPS, TRACKS, computeStreak, longestStreak, stepKey, stepsDue, trackFor, type Ladder } from './badges';
import { CUP_WINS, CUP_YEARS, cupKey } from './cups';
import { GOLDEN_PER_BOAT, MODE_LIST, baseOf, gameScore } from './game';
import { daysCovered, daysToNextRepair, findGap, pickRepairs, repairsEarned, repairsRetired } from './repairs';
import { VISITOR_KINDS, sightingBucket, sightingFor, visitorFor } from './sightings';
import type { CreatureKind, ExtraKind } from '../model/ids';
import type { Wins } from '../model/fleet';
import type { DayResult, PlayerRecord, RepairStock, Sighting, SightingKind } from '../model/player';
import type { Progress, RepairOffer, Stats } from '../model/views';

export const ARCHIVE_WINS_NEEDED = 5;   // past-day wins in one game for the starfish (Bay) or sand dollar (Open Sea)
export const EXTRA_KINDS: ExtraKind[] = ['barnacle', 'starfish', 'sanddollar', 'lobster', 'bluelobster', 'walrus', 'pinkwalrus', 'urchin', 'coralurchin', 'buttercupurchin', 'orca'];
export const SIGHTING_KINDS: SightingKind[] = ['albatross', 'nautilus', 'crab', 'hermit', ...EXTRA_KINDS];

// A saved result's score. Results saved before hints were recorded count as 0 hints.
// The animal a day's game brought: a win sights the creature for its score; a loss (or no game) brings none.
export const sightingOf = (r: DayResult | undefined): CreatureKind | undefined =>
  r && r.status === 'won' ? sightingFor(resultScore(r), baseOf(r.mode)) : undefined;

export const resultScore = (r: DayResult) => gameScore(r.guesses, r.hints ?? 0, r.spyglassPoints ?? 0);

export const emptyRecord = (): PlayerRecord => ({
  results: {}, boats: {}, looks: {}, admiral: null, cups: {},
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

// Same-day daily wins in each game, counted forever (they never reset when a streak breaks). Days, not boards: a
// day with both its midnight and noon board won is one win (docs/TWO-BOARDS-PLAN.md).
export function winsOf(results: Record<string, DayResult>): Wins {
  const days = { bay: new Set<string>(), sea: new Set<string>() };
  for (const r of Object.values(results)) if (r.status === 'won' && r.playedOn === r.dateKey) days[trackFor(r.mode)].add(r.dateKey);
  return { bay: days.bay.size, sea: days.sea.size };
}

// Days played: days with a puzzle finished on its own day, win or lose. (Repairs and the streak months go by these.)
export function daysPlayedOf(results: Record<string, DayResult>): number {
  return new Set(Object.values(results).filter((r) => r.playedOn === r.dateKey).map((r) => r.dateKey)).size;
}

// Where the player stands on the boat ladder (rules/badges.ts): wins, streak, days played, the looks earned, and the
// daily wins each game had when its newest look arrived (worked out from the results and the looks' dates, so older
// saves need nothing new).
export function ladderOf(record: PlayerRecord, streak: number): Ladder {
  const sameDay = Object.values(record.results).filter((r) => r.status === 'won' && r.playedOn === r.dateKey);
  const winsBy = (track: string, day: string) => new Set(sameDay.filter((r) => trackFor(r.mode) === track && r.dateKey <= day).map((r) => r.dateKey)).size;
  const base: Wins = { bay: 0, sea: 0 };
  for (const track of TRACKS) {
    for (const st of STEPS) {
      const look = record.looks[stepKey(st)];
      if (st.track === track && look) base[track] = Math.max(base[track], winsBy(track, look.on));
    }
  }
  return { wins: winsOf(record.results), streak, daysPlayed: daysPlayedOf(record.results), earned: record.looks, base };
}

// ---------- stores ----------

// Repairs in hand, how long until the next one, and whether a broken streak can be mended right now.
// `bonus`: extra repairs every test game starts with (dev only; 0 in real games).
export function repairState(record: PlayerRecord, today: string, bonus: RepairStock = { ones: 0, threes: 0 }) {
  const { results } = record;
  const daysPlayed = daysPlayedOf(results);
  const retired = repairsRetired(daysPlayed);
  const earned = repairsEarned(daysPlayed);
  const used = record.repairs.reduce((sum, r) => ({ ones: sum.ones + r.cost.ones, threes: sum.threes + r.cost.threes }), { ones: 0, threes: 0 });
  // After the streak months there are none to use (the unused ones became golden Spyglasses: goldenLeft).
  const repairs: RepairStock = retired ? { ones: 0, threes: 0 } : {
    ones: Math.max(0, earned.ones + bonus.ones + record.added.ones - used.ones),
    threes: Math.max(0, earned.threes + bonus.threes + record.added.threes - used.threes),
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
  return { repairs, nextRepairIn: daysToNextRepair(daysPlayed), offer, gap, everFound, retired };
}

// When the streak months end, every repair left unused becomes a golden Spyglass. Worked out from the save,
// so nothing new is stored. Test-game bonus repairs don't count.
export function leftoverSpyglasses(record: PlayerRecord): number {
  const daysPlayed = daysPlayedOf(record.results);
  if (!repairsRetired(daysPlayed)) return 0;
  const earned = repairsEarned(daysPlayed);
  const had = earned.ones + earned.threes + record.added.ones + record.added.threes;
  const used = record.repairs.reduce((sum, r) => sum + r.cost.ones + r.cost.threes, 0);
  return Math.max(0, had - used);
}

// Golden Spyglasses: 2 with every streak boat (not the mystery boat), plus the repairs left over when the streak
// months ended, plus any added for testing, minus those used.
export function goldenLeft(record: PlayerRecord): number {
  const boats = BADGES.filter((b) => b.days !== null && record.boats[b.kind]).length;
  return Math.max(0, boats * GOLDEN_PER_BOAT + leftoverSpyglasses(record) + record.added.spyglasses - record.golden.length);
}

// ---------- boats and looks ----------

export type Awards = {
  looks: string[];     // StepKeys reached now, not saved yet
  boats: string[];     // boats that come with them (a boat's first look brings the boat), plus `extra`; biggest last
  cups: string[];      // the year's cups reached now, not saved yet ('bay:1': rules/cups.ts)
  record: PlayerRecord; // the record with these added (dated `today`, earned by `by`)
};

// Every boat look now due on the ladder (rules/badges.ts: stepsDue), plus `extra` boats (the ghost ships).
// Works out what to award; saving it is up to the caller.
// The ladder is path-dependent (each look after the streak months counts 30 wins from the one before), so this
// catches up day by day: every played day after the newest saved look, in order, awards what was due that day,
// dated that day. In real play that's just today; with seeded test days (or a gap in a save) it's the whole way.
// Looks found on a past day have no game (`by` ''); today's carry `by`.
export function awardsDue(record: PlayerRecord, streak: number, today: string, extra: string[] = [], by = ''): Awards {
  const looks = { ...record.looks };
  const boats = { ...record.boats };
  const newLooks: string[] = [];
  const newBoats: string[] = [];
  const award = (step: (typeof STEPS)[number], on: string, game: string) => {
    const key = stepKey(step);
    looks[key] = { on, by: game };
    newLooks.push(key);
    if (!boats[step.kind]) { boats[step.kind] = on; newBoats.push(step.kind); }
  };

  // Running counts, oldest day first: daily wins per game, and days played (win or lose).
  const sameDay = Object.values(record.results).filter((r) => r.playedOn === r.dateKey && r.dateKey <= today);
  const days = [...new Set([...sameDay.map((r) => r.dateKey), today])].sort();
  const winsOn = new Map<string, Wins>();
  for (const r of sameDay) {
    if (r.status !== 'won') continue;
    const w = winsOn.get(r.dateKey) ?? { bay: 0, sea: 0 };
    w[trackFor(r.mode)]++;
    winsOn.set(r.dateKey, w);
  }
  const playedOn = new Set(sameDay.map((r) => r.dateKey));
  const solved = solvedDays(record.results);
  const mended = mendedDays(record);
  const newestSaved = Object.values(record.looks).map((l) => l.on).sort().pop() ?? '';

  const wins: Wins = { bay: 0, sea: 0 };
  const winsAt = new Map<string, Wins>();
  let daysPlayed = 0;
  for (const day of days) {
    const w = winsOn.get(day);
    if (w) { wins.bay += w.bay; wins.sea += w.sea; }
    if (playedOn.has(day)) daysPlayed++;
    winsAt.set(day, { ...wins });
    if (day < newestSaved) continue; // looks up to here are already decided (and saved)
    // The wins each game had when its newest look arrived.
    const base: Wins = { bay: 0, sea: 0 };
    for (const st of STEPS) {
      const look = looks[stepKey(st)];
      if (!look) continue;
      const then = winsAt.get(look.on) ?? winsAtOrBefore(winsAt, look.on);
      base[st.track] = Math.max(base[st.track], then[st.track]);
    }
    const streakThen = day === today ? streak : computeStreak(solved, day, mended);
    for (const step of stepsDue({ wins: { ...wins }, streak: streakThen, daysPlayed, earned: looks, base })) award(step, day, day === today ? by : '');
  }

  for (const kind of extra) if (!boats[kind]) { boats[kind] = today; newBoats.push(kind); }
  // The year's cups: a full year of daily wins in a game (two years: the treasure cup), dated the day it was reached.
  const cups = { ...record.cups };
  const newCups: string[] = [];
  for (const track of TRACKS) for (const year of CUP_YEARS) {
    const key = cupKey(track, year);
    if (cups[key] || wins[track] < CUP_WINS[year]) continue;
    const on = days.find((d) => (winsAt.get(d)?.[track] ?? 0) >= CUP_WINS[year]) ?? today;
    cups[key] = { on, by: on === today ? by : '' };
    newCups.push(key);
  }
  // Ladder order, so the biggest one comes last.
  newBoats.sort((a, b) => BADGES.findIndex((x) => x.kind === a) - BADGES.findIndex((x) => x.kind === b));
  return { looks: newLooks, boats: newBoats, cups: newCups, record: { ...record, looks, boats, cups } };
}

// The running wins on the last counted day on or before `day` (a look dated a day with no game of its own).
function winsAtOrBefore(winsAt: Map<string, Wins>, day: string): Wins {
  let best: Wins = { bay: 0, sea: 0 };
  for (const [d, w] of winsAt) if (d <= day) best = w;
  return best;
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
  const { repairs, nextRepairIn, offer, everFound: repairFound, retired: repairsDone } = repairState(record, today, bonus);
  const s = record.sightings;
  const sum = (k: SightingKind) => sightingSummary(s[k]);
  return {
    streak,
    bestStreak: Math.max(streak, longestStreak(solvedDays(record.results), mendedDays(record))),
    badges: { ...record.boats },
    looksEarned: Object.fromEntries(Object.entries(record.looks).map(([k, v]) => [k, v.on])),
    looksEarnedBy: Object.fromEntries(Object.entries(record.looks).map(([k, v]) => [k, v.by])),
    wins: winsOf(record.results),
    cups: record.cups,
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
    repairsDone,
    repairOffer: offer,
    ladder: ladderOf(record, streak),
    visitors: visitorsSeen(record.results),
  };
}

// The weekday visitors: the day each was first seen, null until then. A visitor swims through the harbor after any
// win on its weekday (the puzzle's date, so archive wins count): seen on the day that win was played.
export function visitorsSeen(results: Record<string, DayResult>): Record<string, string | null> {
  const seen: Record<string, string | null> = Object.fromEntries(VISITOR_KINDS.map((k) => [k, null]));
  for (const r of Object.values(results)) {
    if (r.status !== 'won') continue;
    const k = visitorFor(r.dateKey);
    if (seen[k] === null || r.playedOn < seen[k]!) seen[k] = r.playedOn;
  }
  return seen;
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
    // Both boards of a game (midnight and noon) count in its averages.
    const solved = results.filter((r) => baseOf(r.mode) === mode && r.status === 'won');
    if (solved.length) {
      const sum = solved.reduce((total, r) => total + r.guesses, 0);
      // Hints = everything that helped: Lookouts (+1 each) and spyglass points (+2 for a paid one).
      const hints = solved.reduce((total, r) => total + (r.hints ?? 0) + (r.spyglassPoints ?? 0), 0);
      const scores = solved.reduce((total, r) => total + resultScore(r), 0);
      const n = solved.length;
      stats.you[mode] = { average: sum / n, hints: hints / n, score: scores / n, solved: n };
    }
    stats.you[mode].played = results.filter((r) => baseOf(r.mode) === mode && (r.status === 'won' || r.status === 'lost')).length;
    for (const r of solved) {
      const bucket = sightingBucket(resultScore(r), mode);
      stats.sightings[mode][bucket] = (stats.sightings[mode][bucket] ?? 0) + 1;
    }
  }
  return stats;
}
