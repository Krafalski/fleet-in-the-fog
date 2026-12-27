// Pure game rules. No React, no Reddit, no storage.
// Everything here is a plain function, so it is easy to test and moves to the server unchanged.
import { MAX_REPEATS, NEW_GAME_TIME, NEW_GAME_ZONE, NOON_BOARDS } from '../data/config';
import { addDays } from './dates';
import { testGame, trialAnswers } from '../dev/flags';
import type { Ship, BaseMode, DailyMode, PracticeMode, Mode, Spot } from '../model/ids';
import type { Feedback, Puzzle } from '../model/game';

export const SHIP_COUNT = 6;

export const isPractice = (mode: Mode): mode is PracticeMode => mode.startsWith('practice');
export const MODE_LIST: BaseMode[] = ['easy', 'hard'];

// ---------- the noon boards (web only: NOON_BOARDS) ----------
// Each game has a second daily board at noon: 'easy-noon', 'hard-noon'. Same rules, its own fleet.
export const NOON_ON = NOON_BOARDS;
export const isNoon = (mode: Mode): boolean => mode === 'easy-noon' || mode === 'hard-noon';
// The game a board belongs to: the Bay or the Open Sea.
export const baseOf = (mode: DailyMode): BaseMode => (mode === 'hard' || mode === 'hard-noon' ? 'hard' : 'easy');
// The same board time in the other game (Bay <-> Open Sea), and the other board of the same game.
export const otherGameOf = (mode: DailyMode): DailyMode =>
  ({ easy: 'hard', hard: 'easy', 'easy-noon': 'hard-noon', 'hard-noon': 'easy-noon' } as const)[mode];
export const atNoon = (mode: BaseMode, noon: boolean): DailyMode => (noon ? `${mode}-noon` : mode);
// Every daily board there is: both games, and their noon boards when they're on.
export const DAILY_LIST: DailyMode[] = NOON_ON ? ['easy', 'hard', 'easy-noon', 'hard-noon'] : ['easy', 'hard'];
// Is that day's noon board open yet? Past days always; today, from noon (12 hours after the day's start).
export function noonOpen(dateKey: string, now: Date = new Date()): boolean {
  const [h, m] = NEW_GAME_TIME.split(':').map(Number);
  const noonStart = `${String((h + 12) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return dateKeyFor(now, noonStart) >= dateKey;
}
// A noon board lasts 24 hours, noon to noon: until today's noon board opens, yesterday's is still the
// current one. The current board of each kind is played "on its own day": it counts for the streak and the boats.
export function currentNoonDay(today: string, now: Date = new Date()): string {
  return noonOpen(today, now) ? today : addDays(today, -1);
}
export function isCurrentBoard(dateKey: string, mode: Mode, today: string, now: Date = new Date()): boolean {
  return isNoon(mode) ? dateKey === currentNoonDay(today, now) : dateKey === today;
}
// The day a result is saved as played on: its own day while it's the current board, otherwise today (a past day).
export function playedOnFor(dateKey: string, mode: Mode, today: string, now: Date = new Date()): string {
  return isCurrentBoard(dateKey, mode, today, now) ? dateKey : today;
}

// slots = spots in a row. ships = how many kinds of ship are in play (all six in every mode for now).
// perSpot = feedback marks sit under each ship (true) or are only totals at the end of the row (false).
// Practice picks its own marks and spots (rules/practice.ts); its two rows here are only its starting values.
export const MODES: Record<Mode, { slots: number; ships: number; maxGuesses: number; perSpot: boolean; label: string }> = {
  easy: { slots: 4, ships: 6, maxGuesses: 5, perSpot: true, label: 'Bay' }, // 5 rows: with 6 you couldn't lose
  hard: { slots: 5, ships: 6, maxGuesses: 10, perSpot: false, label: 'Open Sea' },
  // Practice starts with marks under each ship (training wheels); its toggle can switch to totals.
  'easy-noon': { slots: 4, ships: 6, maxGuesses: 5, perSpot: true, label: 'Bay' },
  'hard-noon': { slots: 5, ships: 6, maxGuesses: 10, perSpot: false, label: 'Open Sea' },
  // Practice's starting values only (the Open Sea, rules/practice.ts: PRACTICE_START); each game carries its own.
  practice: { slots: 5, ships: 6, maxGuesses: 10, perSpot: false, label: 'Practice' },
};

// In test games every spot holds this ship (1 = junk). See config.ts.
const TEST_SHIP: Ship = 1;

// The first day with a puzzle. The harbor log does not go back further. Set this when you launch.
export const LAUNCH_DATE = '2026-11-06';

// ---------- scoring ----------

// exact = right ship, right spot. near = right ship, wrong spot.
export function score(guess: Ship[], code: Ship[]): Feedback {
  let exact = 0;
  const guessRest: Ship[] = [];
  const codeRest: Ship[] = [];
  for (let i = 0; i < code.length; i++) {
    if (guess[i] === code[i]) exact++;
    else {
      guessRest.push(guess[i]);
      codeRest.push(code[i]);
    }
  }
  let near = 0;
  for (const ship of guessRest) {
    const at = codeRest.indexOf(ship);
    if (at !== -1) {
      near++;
      codeRest.splice(at, 1); // each ship in the code can only be matched once
    }
  }
  return { exact, near };
}

// The same scoring, spot by spot: exact = right ship here. near = this ship is elsewhere in the fleet.
// Matches are used up left to right, so two junks in the guess with one junk in the fleet give one mark, not two.
export function scoreSpots(guess: Ship[], code: Ship[]): Spot[] {
  const spots: Spot[] = guess.map((ship, i) => (ship === code[i] ? 'exact' : 'miss'));
  const left = code.filter((_, i) => spots[i] !== 'exact');
  guess.forEach((ship, i) => {
    if (spots[i] === 'exact') return;
    const at = left.indexOf(ship);
    if (at !== -1) {
      spots[i] = 'near';
      left.splice(at, 1);
    }
  });
  return spots;
}

// slots: how many spots this game has (rules/reducer.ts: slotsOf).
export function isWin(feedback: Feedback, slots: number): boolean {
  return feedback.exact === slots;
}

// ---------- the daily puzzle ----------

// Turns a string into a number, to seed the random generator.
export function hashString(text: string): number {
  let h = 0;
  for (const ch of text) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return h;
}

// A small seeded random generator (mulberry32). Same seed, same sequence, every time.
export function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// dateKey looks like '2026-11-15'. Everyone gets the same puzzle for the same date and mode.
// IMPORTANT: in the real game, call this on the server only, so nobody can read the answer.
// slots: a practice game's own size (rules/practice.ts); daily games use their mode's.
export function puzzleForDate(dateKey: string, mode: Mode, slots: number = MODES[mode].slots): Puzzle {
  const { ships } = MODES[mode];
  // Practice games pass a made-up key (like 'practice-1763391234567') instead of a date, so each one is new.
  const trial = isPractice(mode) ? undefined : trialAnswers?.[mode as 'easy' | 'hard'];
  if (trial) return { code: trial as Ship[], ruledOut: [] }; // ?answer=... (see config.ts)
  if (testGame && !isPractice(mode)) return { code: new Array<Ship>(slots).fill(TEST_SHIP), ruledOut: [] };
  return { code: randomCode(slots, seededRandom(hashString(`fleet-in-the-fog:${dateKey}:${mode}`)), ships), ruledOut: [] };
}

// Picks ships one spot at a time, never using one ship more than MAX_REPEATS times (any number when it's null).
// `rand` returns a number from 0 up to (not including) 1, like Math.random.
// `ships` = how many kinds are in play (ships 0 up to ships-1).
export function randomCode(slots: number, rand: () => number, ships = SHIP_COUNT): Ship[] {
  // Never fewer repeats than it takes to fill the row, or the loop below could not finish.
  const maxRepeats = MAX_REPEATS === null ? slots : Math.max(1, MAX_REPEATS, Math.ceil(slots / ships));
  const code: Ship[] = [];
  const used = new Array<number>(ships).fill(0);
  while (code.length < slots) {
    const ship = Math.floor(rand() * ships);
    if (used[ship] >= maxRepeats) continue; // roll again
    used[ship]++;
    code.push(ship);
  }
  return code;
}

// Ships a hint could grey out next: not in the code and not already greyed out.
// The hint always gives the lowest-numbered one, so it is the same for every player.
export function nextHint(code: Ship[], ruledOut: Ship[], ships = SHIP_COUNT): Ship | null {
  for (let s = 0; s < ships; s++) {
    if (!code.includes(s) && !ruledOut.includes(s)) return s;
  }
  return null;
}

// ---------- score ----------

// A game's score: every guess plus every hint, plus what spyglasses added. Lower is better, like golf.
// Creatures are sighted by score, so hints and spyglasses cost you a better creature.
// They never cost a guess: you only lose by running out of guesses.
export const gameScore = (guesses: number, hints: number, spyglassPoints = 0) => guesses + hints + spyglassPoints;

// ---------- spyglass ----------
// Hard (and Practice with totals only): spots one ship that is in the right spot and locks it there.
export const SPYGLASS_COST = 2;          // points a regular spyglass adds to the score
export const GOLDEN_PER_BOAT = 2;        // golden (free) spyglasses earned with every new streak boat

// Which spot a spyglass shows: a ship the player already had in the right spot, newest guess first,
// leftmost first, skipping spots already locked. Null when no guess has a right-spot ship left to find.
export function spyglassSpot(code: Ship[], guesses: Ship[][], locked: (Ship | null)[]): { spot: number; ship: Ship } | null {
  for (let g = guesses.length - 1; g >= 0; g--) {
    for (let i = 0; i < code.length; i++) {
      if (guesses[g][i] === code[i] && locked[i] == null) return { spot: i, ship: code[i] };
    }
  }
  return null;
}

// ---------- dates ----------

// Which day's puzzle is live at this moment. The whole world changes puzzle at the same instant:
// NEW_GAME_TIME on the clock in NEW_GAME_ZONE (config.ts). The last two arguments are only for tests.
export function dateKeyFor(date: Date, startTime: string = NEW_GAME_TIME, zone: string = NEW_GAME_ZONE): string {
  // What the calendar and clock say in that zone right now.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const zoneDay = `${part('year')}-${part('month')}-${part('day')}`;
  const minutesNow = Number(part('hour')) * 60 + Number(part('minute'));

  const [startHour, startMinute] = startTime.split(':').map(Number);
  const startsAt = startHour * 60 + startMinute;
  const started = minutesNow >= startsAt; // has today's new game started yet?
  // A morning start: the game is named for the day it starts. An afternoon or evening start: for the day after.
  if (startsAt <= 12 * 60) return started ? zoneDay : addDays(zoneDay, -1);
  return started ? addDays(zoneDay, 1) : zoneDay;
}

// ---------- leaderboard ----------

// One number for a Redis sorted set. Lower is better.
// Fewer guesses always beats a faster time; time only breaks ties.
const MAX_SECONDS = 9999;
export function leaderboardScore(guesses: number, seconds: number): number {
  return guesses * 10000 + Math.min(Math.max(0, Math.round(seconds)), MAX_SECONDS);
}
