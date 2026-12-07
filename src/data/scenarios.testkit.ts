// Scripted play, for tests only: whole stretches of days played through any GameApi, recording what the game hands
// back at every step. The same script run through the old save code (data/legacy) and the new one must give the
// same answers (data/scenarios.test.ts). Only GameApi calls are used, never the saved keys, so a script doesn't care
// how things are saved.
import { addDays } from '../rules/dates';
import { MODES, LAUNCH_DATE, puzzleForDate, score } from '../rules/game';
import { boardRows, newGame } from '../rules/reducer';
import type { DailyMode, Ship } from '../model/ids';
import type { GameState } from '../model/game';
import type { GameApi } from '../model/gameApi';

export type Step = { at: string; what: string; out: unknown };
export type Script = { name: string; run: (api: GameApi, log: (what: string, at: string, out: unknown) => void) => Promise<void> };

const code = (day: string, mode: DailyMode) => puzzleForDate(day, mode).code;
// A wrong guess that shares no ship with the answer when possible (a ship missing from the answer, everywhere).
function miss(day: string, mode: DailyMode, n = 0): Ship[] {
  const c = code(day, mode);
  const absent = [0, 1, 2, 3, 4, 5].filter((s) => !c.includes(s));
  const ship = absent.length ? absent[n % absent.length] : (c[0] + 1) % 6;
  return c.map(() => ship);
}
// Every ship right, every one in the wrong spot (an albatross), or null when this answer can't make one.
export function albatrossFor(day: string, mode: DailyMode): Ship[] | null {
  const c = code(day, mode);
  const perms = (list: Ship[]): Ship[][] => list.length <= 1 ? [list] : list.flatMap((x, i) => perms([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest]));
  return perms(c).find((g) => score(g, c).exact === 0) ?? null;
}

// A finished game, as recordResult expects it: `wrong` misses, then the answer (won) or nothing more (lost).
export function finishedGame(day: string, mode: DailyMode, status: 'won' | 'lost', o: { wrong?: number; hints?: number; tries?: number[]; spyglasses?: number; spyglassPoints?: number; rounds?: number; earlierGuesses?: number } = {}): GameState {
  const s = newGame(day, mode, puzzleForDate(day, mode).ruledOut);
  const rows = status === 'lost' ? boardRows({ ...s, tries: o.tries }) : (o.wrong ?? 2) + 1;
  const guesses = Array.from({ length: rows }, (_, i) => (status === 'won' && i === rows - 1 ? code(day, mode) : miss(day, mode, i)));
  return {
    ...s, status, guesses, feedback: guesses.map((g) => ({ ...score(g, code(day, mode)), spots: [] })),
    answer: code(day, mode), hintsUsed: o.hints ?? 0, tries: o.tries, spyglasses: o.spyglasses ?? 0,
    spyglassPoints: o.spyglassPoints ?? 0, rounds: o.rounds ?? 1, earlierGuesses: o.earlierGuesses ?? 0,
  };
}

// Play one game straight through the api: each guess scored by submitGuess, then recorded. Returns what came back.
async function play(api: GameApi, log: (w: string, at: string, o: unknown) => void, day: string, mode: DailyMode, today: string, guesses: Ship[][]) {
  let s = newGame(day, mode, puzzleForDate(day, mode).ruledOut);
  for (const g of guesses) {
    const r = await api.submitGuess(s, g);
    log(`guess ${g.join('')}`, `${day}:${mode}@${today}`, r);
    s = { ...s, guesses: [...s.guesses, g], feedback: [...s.feedback, r.feedback], status: r.status, answer: r.answer };
    if (r.status !== 'playing') break;
  }
  log('record', `${day}:${mode}@${today}`, await api.recordResult(s, today));
  return s;
}

// Everything the screens can ask for, on one day.
async function look(api: GameApi, log: (w: string, at: string, o: unknown) => void, today: string, days: string[]) {
  log('progress', today, await api.loadProgress(today));
  log('stats', today, await api.loadStats());
  for (const m of ['easy', 'hard'] as DailyMode[]) {
    log(`results ${m}`, today, await api.loadResults(days, m));
    log(`next unplayed ${m}`, today, await api.nextUnplayed(m, today));
  }
  for (const d of days.slice(-3)) log('day', d, await api.loadDay(d));
}

const START = addDays(LAUNCH_DATE, 1);
const span = (from: string, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i));

export const SCRIPTS: Script[] = [
  {
    // Six weeks of daily play: one missed day mended with a repair, both games most days, and a few losses.
    name: 'six weeks of daily play, a repair, losses',
    async run(api, log) {
      const days = span(START, 42);
      for (const [i, day] of days.entries()) {
        if (i === 20) continue; // a missed day
        if (i === 21) { log('progress before repair', day, await api.loadProgress(day)); log('repair', day, await api.useRepair(day)); }
        log('record', `${day}:easy`, await api.recordResult(finishedGame(day, 'easy', i % 9 === 4 ? 'lost' : 'won', { wrong: i % 5, hints: i % 3 === 0 ? 1 : 0 }), day));
        if (i % 3 !== 1) log('record', `${day}:hard`, await api.recordResult(finishedGame(day, 'hard', i % 7 === 2 ? 'lost' : 'won', { wrong: (i * 3) % 9 }), day));
        if (i % 10 === 9) await look(api, log, day, days.slice(0, i + 1));
      }
      await look(api, log, addDays(days[41], 1), days);
      log('boat look', '', await api.saveBoatLook('paper', 'sea'));
      log('progress after choosing a look', '', await api.loadProgress(addDays(days[41], 1)));
    },
  },
  {
    // Rare sightings, all on games played on their own day: albatross and lobsters, nautilus, crab, hermit crab,
    // barnacle, walrus. (Albatrosses here are one per game: see the next script for two in one game.)
    name: 'rare sightings, same-day play',
    async run(api, log) {
      const days = span(START, 30).filter((d) => albatrossFor(d, 'easy') && albatrossFor(d, 'hard'));
      const [a, b, c, d, e, f] = days;
      // albatross on the first guess (a lobster), then the answer
      await play(api, log, a, 'easy', a, [albatrossFor(a, 'easy')!, code(a, 'easy')]);
      await play(api, log, a, 'hard', a, [albatrossFor(a, 'hard')!, code(a, 'hard')]);
      // the same score in both games: a nautilus
      log('record', b, await api.recordResult(finishedGame(b, 'easy', 'won', { wrong: 2 }), b));
      log('record', b, await api.recordResult(finishedGame(b, 'hard', 'won', { wrong: 2 }), b));
      // the Bay took more guesses than the Open Sea: a crab
      log('record', c, await api.recordResult(finishedGame(c, 'easy', 'won', { wrong: 4 }), c));
      log('record', c, await api.recordResult(finishedGame(c, 'hard', 'won', { wrong: 1 }), c));
      // a loss, then a win after Keep trying: a hermit crab (the result stays the loss)
      log('record', d, await api.recordResult(finishedGame(d, 'easy', 'lost'), d));
      log('record', d, await api.recordResult({ ...finishedGame(d, 'easy', 'won', { wrong: 7 }), tries: [6] }, d));
      // lost the first Keep trying too: a barnacle, once ever
      log('record', e, await api.recordResult({ ...finishedGame(e, 'hard', 'lost', { tries: [10] }), tries: [10] }, e));
      log('record', e, await api.recordResult({ ...finishedGame(e, 'hard', 'lost', { tries: [10] }), tries: [10] }, e));
      // a win on the very last row: a walrus
      log('record', f, await api.recordResult(finishedGame(f, 'easy', 'won', { wrong: MODES.easy.maxGuesses - 1 }), f));
      await look(api, log, f, days);
    },
  },
  {
    // Past days played later: they count for sightings and averages, never for the streak or boats.
    // Five past Bay wins bring the starfish; five past Open Sea wins the sand dollar.
    name: 'past days played later: starfish, sand dollar, sightings on past days',
    async run(api, log) {
      const today = addDays(START, 40);
      log('record', today, await api.recordResult(finishedGame(today, 'easy', 'won'), today));
      for (const day of span(START, 6)) {
        log('record', `${day}:easy`, await api.recordResult(finishedGame(day, 'easy', 'won', { wrong: 3 }), today));
        log('record', `${day}:hard`, await api.recordResult(finishedGame(day, 'hard', 'won', { wrong: 3 }), today)); // nautilus on a past day
      }
      const g = span(addDays(START, 10), 10).find((d) => albatrossFor(d, 'easy'))!;
      await play(api, log, g, 'easy', today, [albatrossFor(g, 'easy')!, code(g, 'easy')]); // a lobster on a past day
      await look(api, log, today, span(START, 41));
    },
  },
  {
    // Spyglasses: golden ones come with boats, are spent on a daily game's first try, then cost points.
    name: 'spyglasses, compasses, boat looks',
    async run(api, log) {
      const days = span(START, 8);
      for (const day of days.slice(0, 7)) log('record', day, await api.recordResult(finishedGame(day, 'easy', 'won'), day));
      const day = days[7];
      let s = newGame(day, 'hard', puzzleForDate(day, 'hard').ruledOut);
      // a first guess with at least one ship in its spot
      const c = code(day, 'hard');
      const g = c.map((x, i) => (i === 0 ? x : miss(day, 'hard')[0]));
      const r = await api.submitGuess(s, g);
      s = { ...s, guesses: [g], feedback: [r.feedback] };
      for (let n = 0; n < 3; n++) {
        log('check spyglass', day, await api.checkSpyglass(s));
        const use = await api.useSpyglass(s, day);
        log('use spyglass', day, use);
        if (use) s = { ...s, locked: s.locked.map((x, i) => (i === use.spot ? use.ship : x)), spyglasses: s.spyglasses + 1, spyglassPoints: s.spyglassPoints + use.cost };
      }
      log('compass gold', day, await api.findCompass(day, 'gold'));
      log('compass gold again', day, await api.findCompass(day, 'gold'));
      log('compass silver', day, await api.findCompass(day, 'silver'));
      log('has compass', day, [api.hasCompass?.('gold'), api.hasCompass?.('silver')]);
      log('record', day, await api.recordResult({ ...s, status: 'won', guesses: [g, c], feedback: [r.feedback, { ...score(c, c), spots: [] }] }, day));
      await look(api, log, day, days);
    },
  },
];

// Run a script through an api and return every step, in order.
export async function runScript(script: Script, api: GameApi): Promise<Step[]> {
  const steps: Step[] = [];
  await script.run(api, (what, at, out) => { steps.push({ at, what, out: JSON.parse(JSON.stringify(out ?? null)) }); });
  return steps;
}
