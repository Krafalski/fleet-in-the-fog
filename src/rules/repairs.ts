// Streak repair rules. Plain functions, no React and no storage.
//
// - Repairs are for the streak months only (the first 60 days played, rules/badges.ts): one on days played 4, 25 and
//   40, each mending one missed day. After day 60 the streak no longer holds boats back, so repairs retire, and every
//   one left unused becomes a golden Spyglass. (docs/REWARDS-PLAN.md)
// - Older saves and test add-ons may hold three-day repairs; they still mend up to three days until then.
// - Repairs can be combined to mend a longer gap, but the whole gap has to be covered.
// - A mended day does not add to the streak. The streak picks up where it was before the gap.
import { addDays } from './dates';
import type { RepairStock } from '../model/player';

export const REPAIR_DAYS = [4, 25, 40]; // days played that bring a one-day repair, in the streak months
export const REPAIRS_UNTIL = 60;         // days played: after this, repairs retire (the streak months end)
export const BIG_REPAIR_DAYS = 3;        // days an older three-day repair can mend

// Every repair a player has earned so far, used or not (all one-day repairs).
export function repairsEarned(daysPlayed: number): RepairStock {
  return { ones: repairCount(daysPlayed), threes: 0 };
}

// How many repairs `daysPlayed` days have earned.
export function repairCount(daysPlayed: number): number {
  return REPAIR_DAYS.filter((d) => daysPlayed >= d).length;
}

// How many more days of play until the next repair, or null when no more are coming.
export function daysToNextRepair(daysPlayed: number): number | null {
  const next = REPAIR_DAYS.find((d) => d > daysPlayed);
  return next === undefined ? null : next - daysPlayed;
}

// Repairs are over once the streak months end.
export const repairsRetired = (daysPlayed: number) => daysPlayed > REPAIRS_UNTIL;

// The most days a pile of repairs can mend.
export function daysCovered(stock: RepairStock): number {
  return stock.ones + stock.threes * BIG_REPAIR_DAYS;
}

// Which repairs to spend on a gap of `gap` missed days, or null if the pile cannot cover it.
// Wastes as little as possible, and after that spends as few repairs as possible.
export function pickRepairs(gap: number, stock: RepairStock): RepairStock | null {
  let best: RepairStock | null = null;
  let bestWaste = Infinity;
  for (let threes = 0; threes <= stock.threes; threes++) {
    const ones = Math.max(0, gap - threes * BIG_REPAIR_DAYS);
    if (ones > stock.ones) continue;
    const waste = ones + threes * BIG_REPAIR_DAYS - gap;
    const better = waste < bestWaste || (waste === bestWaste && best !== null && ones + threes < best.ones + best.threes);
    if (best === null || better) {
      best = { ones, threes };
      bestWaste = waste;
    }
  }
  return gap > 0 ? best : null;
}

// The missed days between the player's current run and the run before it, newest first.
// Null when there is nothing to mend: no gap, no earlier run, or a gap longer than `maxDays`.
// `mendedDays` are days already repaired; they hold a run together like played days do.
export function findGap(playedDays: Set<string>, mendedDays: Set<string>, today: string, maxDays: number): string[] | null {
  const held = (day: string) => playedDays.has(day) || mendedDays.has(day);
  // Step back over the current run. If today has not been played yet, the run can still end yesterday.
  let day = playedDays.has(today) ? today : addDays(today, -1);
  while (held(day)) day = addDays(day, -1);
  // Now `day` is the newest missed day. Collect missed days until the earlier run shows up.
  const gap: string[] = [];
  while (!held(day)) {
    gap.push(day);
    if (gap.length > maxDays) return null;
    day = addDays(day, -1);
  }
  return gap;
}
