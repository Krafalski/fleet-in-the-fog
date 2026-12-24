// ?harbor-plays=… (Karo, Dec 24): test today's live board with your real harbor, without touching your real game.
// Works anywhere (your live site, a phone), like ?answer=. Each page load copies your real save into the trial save
// ('fog-trial'), clears the chosen board there, and fills it so one tap on Log guess shows the moment:
//   loss       every row but the last a miss; the last row holds one more miss (then Keep trying, Reveal, the ghost)
//   walrus     every row but the last a miss; the last row holds the winning guess
//   albatross  row 1 a miss; row 2 holds every right ship, each in a wrong spot
//   lobster    row 1 holds the albatross (red lobster in the Bay, blue on the Open Sea)
//   no-match   row 1 holds ships that aren't in the fleet (the no-match plane)
// Which board: &game=bay (the default) or sea, and &fleet=morning or noon (default: whichever is current, the noon
// fleet once it has opened). &answer= still picks the fleet yourself (the morning boards only).
// Where the copy starts (&start=, kept in the address, so every retest starts the same way):
//   real (the default)  your real save        fresh          an empty save (a brand-new player)
//   seed-30             an empty save with the last 30 days solved, in both games (any number)
//   real+seed-10        your real save, plus the last 10 days solved where they aren't already
// Drop ?harbor-plays from the address to get back to your real game, just as you left it.
import { MODES, atNoon, currentNoonDay, noonOpen, puzzleForDate, score, scoreSpots } from '../rules/game';
import { newGame } from '../rules/reducer';
import type { Feedback, GameState } from '../model/game';
import type { DailyMode, Ship } from '../model/ids';

export const HARBOR_PLAYS = ['loss', 'walrus', 'albatross', 'lobster', 'no-match'] as const;
export type HarborPlay = (typeof HARBOR_PLAYS)[number];

const params = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);
const asked = params.get('harbor-plays');
export const harborPlay: HarborPlay | null = (HARBOR_PLAYS as readonly string[]).includes(asked ?? '') ? asked as HarborPlay : null;

// Where the throwaway copy starts (&start=): from your real save or empty, and how many past days to seed.
export type PlaysStart = { copy: boolean; seed: number; label: string };
export function readStart(text: string | null): PlaysStart | null {
  const t = (text ?? 'real').toLowerCase();
  if (t === 'real') return { copy: true, seed: 0, label: '' };
  if (t === 'fresh') return { copy: false, seed: 0, label: 'fresh' };
  const m = /^(real[+ ])?seed-(\d{1,4})$/.exec(t); // a + typed in an address arrives as a space
  if (!m || Number(m[2]) < 1) return null;
  return { copy: !!m[1], seed: Number(m[2]), label: t.replace(' ', '+') };
}
export const playsStart = readStart(params.get('start'));

// The board to fill: its puzzle day and mode.
export function playsBoard(today: string, now: Date = new Date()): { dateKey: string; mode: DailyMode } {
  const sea = params.get('game') === 'sea';
  const fleet = params.get('fleet');
  const noon = fleet === 'noon' || (fleet !== 'morning' && noonOpen(today, now));
  return { dateKey: noon ? currentNoonDay(today, now) : today, mode: atNoon(sea ? 'hard' : 'easy', noon) };
}

// ---------- the rows (pure: tested in harborPlays.test.ts) ----------

const isWin = (f: Feedback, slots: number) => f.exact === slots;
const isAlbatross = (f: Feedback, slots: number) => f.exact === 0 && f.near === slots;

// Every right ship, each in a wrong spot (an albatross), or null when there's none: when one ship fills more than half
// the fleet, some copy of it has to stay in a right spot.
export function albatrossFor(code: Ship[]): Ship[] | null {
  const n = code.length;
  const used = new Array<boolean>(n).fill(false);
  const out: Ship[] = [];
  const place = (i: number): boolean => {
    if (i === n) return true;
    for (let j = 0; j < n; j++) {
      if (used[j] || code[j] === code[i]) continue;
      used[j] = true; out.push(code[j]);
      if (place(i + 1)) return true;
      used[j] = false; out.pop();
    }
    return false;
  };
  return place(0) ? out : null;
}

// Misses: different rows that neither win nor make an albatross (so no sighting sneaks in early). The plain ones
// first (one ship all along the row), then mixes.
export function missesFor(code: Ship[], ships: number, count: number): Ship[][] {
  const slots = code.length;
  const out: Ship[][] = [];
  const ok = (row: Ship[]) => { const f = score(row, code); return !isWin(f, slots) && !isAlbatross(f, slots); };
  for (let s = 0; s < ships && out.length < count; s++) {
    const row = new Array<Ship>(slots).fill(s);
    if (ok(row)) out.push(row);
  }
  for (let n = 0; out.length < count && n < ships ** slots; n++) {
    const row = Array.from({ length: slots }, (_, i) => Math.floor(n / ships ** i) % ships);
    if (new Set(row).size > 1 && ok(row)) out.push(row);
  }
  return out;
}

// The rows logged already, and the row left ready to log; or why it can't be done.
export function playsFor(play: HarborPlay, code: Ship[], ships: number, rows: number): { logged: Ship[][]; ready: Ship[] } | { error: string } {
  switch (play) {
    case 'loss': { const m = missesFor(code, ships, rows); return { logged: m.slice(0, rows - 1), ready: m[rows - 1] }; }
    case 'walrus': return { logged: missesFor(code, ships, rows - 1), ready: [...code] };
    case 'albatross':
    case 'lobster': {
      const alb = albatrossFor(code);
      if (!alb) return { error: 'albatross' };
      return play === 'lobster' ? { logged: [], ready: alb } : { logged: missesFor(code, ships, 1), ready: alb };
    }
    case 'no-match': {
      const away = Array.from({ length: ships }, (_, s) => s).find((s) => !code.includes(s))!;
      return { logged: [], ready: new Array<Ship>(code.length).fill(away) };
    }
  }
}

// A letter for each ship, for the address (as ?answer= reads them).
const LETTERS = 'YPRGBC';
// A fleet an albatross can come from, to suggest when today's can't: every ship different.
export const albatrossAnswer = (slots: number) => LETTERS.slice(0, slots);

// The game state for a board filled with these rows.
export function filledGame(dateKey: string, mode: DailyMode, code: Ship[], plays: { logged: Ship[][]; ready: Ship[] }): GameState {
  const fresh = newGame(dateKey, mode, puzzleForDate(dateKey, mode).ruledOut);
  return {
    ...fresh,
    guesses: plays.logged,
    feedback: plays.logged.map((row) => ({ ...score(row, code), spots: scoreSpots(row, code) })),
    current: [...plays.ready],
  };
}

// ---------- setting it up (on page load) ----------

export type PlaysNote = { board: string; play: HarborPlay; problem: string | null };
// What this page load set up (the ribbon and the note read it); null without ?harbor-plays.
export let playsNote: PlaysNote | null = null;

// Copies the real save into the trial save, clears the board there, and fills it (playsNote says how it went).
// `trial` is the trial save's prefix ('fog-trial').
// seed: seeds `days` past days in both games into the trial save (dev/devUrl.ts does the seeding).
export function setUpHarborPlays(play: HarborPlay, today: string, trial: string, seed: (days: number) => void): void {
  playsNote = setUp(play, today, trial, seed);
}
function setUp(play: HarborPlay, today: string, trial: string, seed: (days: number) => void): PlaysNote {
  const board = playsBoard(today);
  const start = playsStart ?? { copy: true, seed: 0, label: '' };
  const name = `${board.mode.startsWith('hard') ? 'Open Sea' : 'Bay'} ${board.mode.endsWith('noon') ? 'noon' : 'morning'}${start.label ? ` · ${start.label}` : ''}`;
  if (!playsStart) return { board: name, play, problem: `&start=${(params.get('start') ?? '').replace(' ', '+')} isn't a start the harbor plays know: real, fresh, seed-30 or real+seed-10.` };
  // Your real save, copied (the trial was wiped just before), so the harbor has everything it really has.
  if (start.copy) {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('fog:')) localStorage.setItem(`${trial}:${key.slice(4)}`, localStorage.getItem(key)!);
    }
  }
  if (start.seed) seed(start.seed);
  // This board, as if not played yet.
  localStorage.removeItem(`${trial}:game:${board.dateKey}:${board.mode}`);
  localStorage.removeItem(`${trial}:v2:result:${board.dateKey}:${board.mode}`);
  const code = puzzleForDate(board.dateKey, board.mode).code;
  const { ships, maxGuesses } = MODES[board.mode];
  const plays = playsFor(play, code, ships, maxGuesses);
  if ('error' in plays) {
    return { board: name, play, problem: `No albatross is possible on this fleet: one ship fills more than half of it. Try again another day, or add ${board.mode.endsWith('noon') ? '&fleet=morning' : ''}&answer=${albatrossAnswer(code.length)} to the address.` };
  }
  localStorage.setItem(`${trial}:game:${board.dateKey}:${board.mode}`, JSON.stringify(filledGame(board.dateKey, board.mode, code, plays)));
  return { board: name, play, problem: null };
}
