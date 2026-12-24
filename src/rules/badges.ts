// The badge boats and the streak rules. Plain data and functions, no React.
import { addDays } from './dates';
import type { DailyMode, Track } from '../model/ids';
import type { Badge, Ladder, StepLook, Step } from '../model/fleet';
export type { Ladder };

// In earning order. `days`: in the streak months (the first 60 days played), the days in a row a boat asks for.
// `how` says it in words; after the streak months each boat comes 30 daily wins after the one before (see below).
export const BADGES: Badge[] = [
  { kind: 'paper', name: 'Paper boat', how: 'First win', days: 1, note: "Folded from a page of the harbor log. Floats better than it should." },
  { kind: 'kayak', name: 'Kayak', how: '2 days in a row', days: 2, note: "One seat, one paddle, back the next day. That's how it starts." },
  { kind: 'rowboat', name: 'Rowboat', how: '3 days in a row', days: 3, note: "Two oars and a steady pull. Every fleet starts somewhere." },
  { kind: 'canoe', name: 'Canoe', how: '7 days in a row', days: 7, note: "Slips through the reeds without a sound. A full week on the water." },
  { kind: 'raft', name: 'Raft', how: '10 days in a row', days: 10, note: "Lashed together from driftwood. It holds, mostly." },
  { kind: 'gondola', name: 'Gondola', how: '14 days in a row', days: 14, note: "Glides in from quieter canals. Two weeks without missing a tide." },
  { kind: 'outrigger', name: 'Outrigger', how: '21 days in a row', days: 21, note: "A float on one side keeps it steady. Three weeks and you've found your balance." },
  { kind: 'houseboat', name: 'Houseboat', how: '30 days in a row', days: 30, note: "After a month, you more or less live here." },
  { kind: 'catamaran', name: 'Catamaran', how: '45 wins, 30 days in a row', days: 45, note: "Two hulls, twice the balance. Halfway to the next month already." },
  { kind: 'ferry', name: 'Ferry', how: '30 wins after the last boat', days: 60, note: "Runs on schedule, rain or fog. Just like you." },
  { kind: 'lightship', name: 'Lightship', how: '30 wins after the last boat', days: 90, note: "Anchored where no lighthouse can stand. Other ships steer by it." },
  { kind: 'paddle', name: 'Paddle steamer', how: '30 wins after the last boat', days: 120, note: "Churns upriver at its own pace. Never in a hurry, never late." },
  { kind: 'cargo', name: 'Cargo ship', how: '30 wins after the last boat', days: 150, note: "Stacked high and riding low. Five months of deliveries." },
  { kind: 'longship', name: 'Longship', how: '30 wins after the last boat', days: 180, note: "Shields along the rail, striped sail up. Half a year at sea." },
  { kind: 'pirate', name: 'Pirate ship', how: '30 wins after the last boat', days: 210, note: "Flies its own flag. Nobody is quite sure when it arrived." },
  { kind: 'icebreaker', name: 'Icebreaker', how: '30 wins after the last boat', days: 240, note: "Goes where the harbor freezes over. Nothing stops it." },
  { kind: 'submarine', name: 'Submarine', how: '30 wins after the last boat', days: 270, note: "Mostly below the surface. It was here the whole time." },
  { kind: 'tallship', name: 'Tall ship', how: '30 wins after the last boat', days: 300, note: "Three masts, full sail. The whole harbor turns to look." },
  { kind: 'liner', name: 'Ocean liner', how: '30 wins after the last boat', days: 330, note: "Three funnels and a crossing nearly done." },
  { kind: 'galleon', name: 'Golden galleon', how: 'A full year: 360 wins', days: 360, note: "A full year in the fog. The harbor is yours." },
  { kind: 'ghost', name: 'Ghost ship', how: 'Mystery', days: null, note: "Seen only on the nights a fleet slips away. Some say it knows the answer." },
];

// The mystery boat: earned the first time a fleet slips away.
export const MYSTERY_BADGE = 'ghost';
// The ghost ship has two looks: the light one comes with a Bay loss, the dark one with an Open Sea loss.
// Both live in the same harbor spot; the player picks which one shows.
export const GHOST_DARK = 'ghostDark';
export const ghostFor = (mode: DailyMode) => (mode === 'hard' || mode === 'hard-noon' ? GHOST_DARK : MYSTERY_BADGE);

// ---------- Two tracks: every boat has a Bay look and an Open Sea look, in two years ----------
// Year 1: the Bay look is the boat's own colors, the Open Sea look is the same boat in inverse colors.
// Year 2: the Bay look is gold, the Open Sea look is jewel tones. There's no year 3.
// Each game (track) earns its looks in order, one after another, on its own schedule:
//   - The first 60 days played are the streak months (traditional gamification): a streak boat (up to the Catamaran)
//     needs that many days in a row (never more than 30) and that many daily wins in its game. The Open Sea's come one day after the Bay's
//     (Kayak 3, Rowboat 4 …), so two boats never land on the same day. The Paper boat is the first win in each game.
//   - After that, no streak is needed: the next look in a game comes 30 daily wins after the newest one in that game
//     (18 in year two), so boats never bunch up, and a missed day only slows things down. The streak is for bragging rights.
// Only daily wins count (played on their own day): the Harbor log has its own rewards. (docs/REWARDS-PLAN.md)
export const TRACKS: Track[] = ['bay', 'sea'];
export const TRACK_NAME: Record<Track, string> = { bay: 'Bay', sea: 'Open Sea' };
// Either board of a game (midnight or noon) is the same track.
export const trackFor = (mode: DailyMode): Track => (mode === 'hard' || mode === 'hard-noon' ? 'sea' : 'bay');
export const STREAK_MONTHS = 60;  // days played that count as the streak months
export const STREAK_CAP = 30;     // the longest streak a look asks for
export const WINS_PER_BOAT = 30;  // after the streak months: daily wins in a game from one look to the next
export const WINS_PER_BOAT_YEAR_2 = 18; // year two's looks come quicker, so the second galleon lands at 720 wins (Karo, Dec 24)
// The daily wins between a look and the one before it, after the streak months.
export const gapOf = (step: Step) => (step.year === 2 ? WINS_PER_BOAT_YEAR_2 : WINS_PER_BOAT);
export const SEA_LAG = 1;         // the Open Sea's streak looks come this many days after the Bay's
export const LAST_STREAK_BOAT = 45; // the streak boats go up to the Catamaran (day 45); the Ferry on is every 30 wins
export const YEAR_BOAT = 'galleon';  // except the Golden galleon: a full year, 360 Bay wins (361 on the Open Sea) …
export const YEAR_BOAT_GAP = 15;    // … and at least this many wins after the boat before it
export const DAYS_PER_YEAR = 360; // year 2's place in the order (its looks come on the 30-wins schedule)
export const LOOK_FOR: Record<Track, [StepLook, StepLook]> = { bay: ['color', 'gold'], sea: ['sea', 'jewel'] };

export const stepKey = (s: { kind: string; look: string }) => `${s.kind}:${s.look}`;
// `need`: in the streak months, the days in a row (and daily wins) a year-1 look asks for. It also sets the order.
export const STEPS: Step[] = TRACKS.flatMap((track) => ([1, 2] as const).flatMap((year) =>
  BADGES.filter((b) => b.days !== null).map((b) => ({
    kind: b.kind, name: b.name, track, year, look: LOOK_FOR[track][year - 1],
    need: b.days! + (year - 1) * DAYS_PER_YEAR + (track === 'sea' && b.days! > 1 ? SEA_LAG : 0),
  }))))
  .sort((a, b) => a.need - b.need || (a.track === b.track ? 0 : a.track === 'bay' ? -1 : 1));
// One game's looks, in the order they're earned.
export const trackSteps = (track: Track): Step[] => STEPS.filter((s) => s.track === track);

export const inStreakMonths = (l: Ladder) => l.daysPlayed <= STREAK_MONTHS;
// A streak boat: a year-1 look up to the Catamaran. Only these follow the streak in the streak months.
export const isStreakStep = (step: Step) => step.year === 1 && step.need <= LAST_STREAK_BOAT + SEA_LAG;

// What a look asks for: daily wins in its game (a total, not "more"), and days in a row (0 = none).
// After the streak months the looks still to come are 30 wins apart, counted from the newest one earned.
export function stepNeeds(step: Step, l: Ladder): { wins: number; days: number } {
  const pending = trackSteps(step.track).filter((s) => !l.earned[stepKey(s)]);
  const place = pending.indexOf(step);
  if (step.year === 1 && step.need === 1) return { wins: 1, days: 0 };                // the Paper boat: the first win
  if (isStreakStep(step) && inStreakMonths(l)) return { wins: step.need, days: Math.min(step.need, STREAK_CAP) };
  // Wins when the boat before this one comes: the newest look's wins, plus the gap to each look still waiting ahead of it.
  const before = l.base[step.track] + pending.slice(0, Math.max(place, 0)).reduce((sum, s) => sum + gapOf(s), 0);
  // The Golden galleon breaks the rhythm on purpose, to land on a full year for an every-day player (Karo, Dec 19).
  if (step.year === 1 && step.kind === YEAR_BOAT) return { wins: Math.max(step.need, before + YEAR_BOAT_GAP), days: 0 };
  return { wins: before + gapOf(step), days: 0 };
}
// How far a look still is: more daily wins in its game, and more days in a row.
export function stepToGo(step: Step, l: Ladder): { wins: number; days: number } {
  const need = stepNeeds(step, l);
  return { wins: Math.max(0, need.wins - l.wins[step.track]), days: Math.max(0, need.days - l.streak) };
}
// How a look is earned, in a few words: "7 days in a row", "45 wins, 30 days in a row" (the streak boats, with the
// Open Sea's one day later), "First win", or "30 wins after the last boat" (everything after the Catamaran).
export function stepHow(step: Step): string {
  if (step.year === 1 && step.need === 1) return 'First win';
  if (step.year === 1 && step.kind === YEAR_BOAT) return `A full year: ${step.need} wins`;
  if (!isStreakStep(step)) return `${gapOf(step)} wins after the last boat`;
  return step.need <= STREAK_CAP ? `${step.need} days in a row` : `${step.need} wins, ${STREAK_CAP} days in a row`;
}

// The looks due now, in order: in each game, the next look while it's ready (after the streak months that's one at
// most, since the one after it needs 30 more wins).
export function stepsDue(l: Ladder): Step[] {
  const due: Step[] = [];
  for (const track of TRACKS) {
    const earned = { ...l.earned };
    const base = { ...l.base };
    for (;;) {
      const next = trackSteps(track).find((s) => !earned[stepKey(s)]);
      if (!next) break;
      const toGo = stepToGo(next, { ...l, earned, base });
      if (toGo.wins > 0 || toGo.days > 0) break;
      due.push(next);
      earned[stepKey(next)] = true;
      base[track] = l.wins[track];
    }
  }
  return due;
}

// The longest streak ever: the longest run of solved days (mended days hold a run together but don't add to it).
export function longestStreak(playedDays: Set<string>, mendedDays: Set<string> = new Set()): number {
  let best = 0;
  for (const day of playedDays) {
    if (playedDays.has(addDays(day, 1)) || mendedDays.has(addDays(day, 1))) continue; // only count from a run's last day
    best = Math.max(best, computeStreak(playedDays, day, mendedDays));
  }
  return best;
}

// How many days in a row the player has solved a puzzle, ending today
// (or yesterday, if today's has not been played yet).
// Days mended with a streak repair keep the run going but do not add to the count.
export function computeStreak(playedDays: Set<string>, today: string, mendedDays: Set<string> = new Set()): number {
  let day = playedDays.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (playedDays.has(day) || mendedDays.has(day)) {
    if (playedDays.has(day)) streak++;
    day = addDays(day, -1);
  }
  return streak;
}
