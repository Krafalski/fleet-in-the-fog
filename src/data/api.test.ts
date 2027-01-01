// The saving side of the game: what a win actually stores, tested the same way console-streak-testing.js
// is used by hand: fake some past days, win today, then check what was saved.
// Runs in Node with a small stand-in for the browser's localStorage, so no browser is needed.
import { beforeEach, describe, expect, test } from 'vitest';

// ---- a pretend localStorage (data keys are enumerable, like the real one; the methods are not)
const storage = {} as Record<string, string> & Storage;
for (const [name, fn] of Object.entries({
  getItem: (k: string) => (k in storage ? storage[k] : null),
  setItem: (k: string, v: string) => { storage[k] = String(v); },
  removeItem: (k: string) => { delete storage[k]; },
  clear: () => { for (const k of Object.keys(storage)) delete storage[k]; },
  key: (i: number) => Object.keys(storage)[i] ?? null,
})) Object.defineProperty(storage, name, { value: fn, enumerable: false });
Object.defineProperty(storage, 'length', { get: () => Object.keys(storage).length, enumerable: false });
(globalThis as unknown as { localStorage: Storage }).localStorage = storage;

import { api, devSeedResult, resetToday } from './api';
import { loadPracticeChest } from './practiceChest';
import { addDays } from '../rules/dates';
import { BADGES } from '../rules/badges';
import { boardRows, newGame } from '../rules/reducer';
import { MODES, puzzleForDate } from '../rules/game';
import { answerLine, parseDays, seedDays } from '../dev/devUrl';
import type { DailyMode, Ship } from '../model/ids';
import type { GameState } from '../model/game';
import type { DayResult } from '../model/player';
// Practice set up like the Bay (marks under each ship, 4 spots), for the practice tests below.
const BAY_SIZE = { perSpot: true, slots: 4 };

const TODAY = '2027-06-15';
// What the game would show, read through the api (tests don't look at how things are saved).
const progress = () => api.loadProgress(TODAY);
const resultOf = async (mode: DailyMode = 'easy') => (await api.loadDay(TODAY))[mode];

// Same as seed() in console-streak-testing.js: n solved days before today, minus any skipped (1 = yesterday).
function seed(n: number, skip: number[] = [], mode: DailyMode = 'easy') {
  for (let i = 1; i <= n; i++) {
    if (skip.includes(i)) continue;
    const day = addDays(TODAY, -i);
    devSeedResult({ dateKey: day, mode, status: 'won', guesses: 4, rounds: 1, hints: 0, playedOn: day });
  }
}

// Finish today's game: won in 3 guesses, or lost.
function finished(status: 'won' | 'lost', mode: DailyMode = 'easy'): GameState {
  const s = newGame(TODAY, mode);
  const row = new Array(s.current.length).fill(0);
  return { ...s, status, guesses: [row, row, row], feedback: [], answer: row };
}
const winToday = (mode: DailyMode = 'easy') => api.recordResult(finished('won', mode), TODAY);

beforeEach(() => storage.clear());

describe('streak boats', () => {
  test('a first win earns the paper boat', async () => {
    const out = await winToday();
    expect(out.streak).toBe(1);
    expect(out.newBadges).toEqual(['paper']);
  });

  test('2 seeded days and a win: a 3-day streak, the kayak and the rowboat', async () => {
    seed(2);
    const out = await winToday();
    expect(out.streak).toBe(3);
    expect(out.newBadges).toEqual(['paper', 'kayak', 'rowboat']);
  });

  test('359 seeded days and a win: all 20 streak boats, the Golden galleon today (a full year), but no ghost ship', async () => {
    seed(359); // streak boats to the Catamaran (45), then every 30 wins (the Ferry at 75 …), and the galleon on day 360
    await winToday();
    const { badges } = await progress();
    expect(Object.keys(badges).length).toBe(20);
    expect(badges.galleon).toBe(TODAY);
    expect(badges.paper).toBe(addDays(TODAY, -359)); // each boat dated the day it was reached
    expect(badges.ghost === undefined).toBe(true);
  });

  test('after the Catamaran, a boat every 30 wins: the Ferry on win 75, not 74', async () => {
    seed(73);
    await winToday();
    expect((await progress()).badges.ferry === undefined).toBe(true);
    storage.clear();
    seed(74);
    await winToday();
    expect((await progress()).badges.ferry).toBe(TODAY);
  });

  test('a loss earns the ghost ship and does not add to the streak', async () => {
    seed(4);
    const out = await api.recordResult(finished('lost'), TODAY);
    expect(out.newBadges.includes('ghost')).toBe(true);
    expect(out.streak).toBe(4);
  });

  test('a Bay loss brings the light ghost, an Open Sea loss the dark one', async () => {
    expect((await api.recordResult(finished('lost', 'easy'), TODAY)).newBadges).toEqual(['ghost']);
    expect((await api.recordResult(finished('lost', 'hard'), TODAY)).newBadges).toEqual(['ghostDark']);
    const { badges } = await progress();
    expect([badges.ghost, badges.ghostDark]).toEqual([TODAY, TODAY]);
  });

  test('winning both modes on one day counts once, and awards nothing twice', async () => {
    seed(2);
    await winToday('easy');
    const second = await winToday('hard');
    expect(second.streak).toBe(3);
    expect(second.newBadges).toEqual([]);
  });

  test('a day finished twice keeps the first result', async () => {
    await winToday();
    const again = await api.recordResult(finished('lost'), TODAY);
    expect(again.newBadges).toEqual([]);
    expect((await resultOf())?.status).toBe('won');
  });
});

describe('two tracks: Bay and Open Sea looks', () => {
  const looksOf = async () => (await api.loadProgress(TODAY)).looksEarned;

  test('30 days of Bay only: Bay looks up to the houseboat, no Open Sea looks', async () => {
    seed(29);
    await winToday('easy');
    const looks = await looksOf();
    expect(looks['houseboat:color']).toBe(TODAY);
    expect(looks['catamaran:color']).toBe(undefined as unknown as string); // needs 45 Bay wins
    expect(Object.keys(looks).some((k) => k.endsWith(':sea'))).toBe(false);
  });

  test('then 5 Open Sea wins: Open Sea paper boat, kayak and rowboat, not the canoe', async () => {
    seed(29);
    seed(4, [], 'hard');
    await winToday('easy');
    await winToday('hard');
    const { looksEarned, wins } = await api.loadProgress(TODAY);
    expect(wins).toEqual({ bay: 30, sea: 5 });
    expect(['paper', 'kayak', 'rowboat'].every((k) => looksEarned[`${k}:sea`])).toBe(true);
    expect(looksEarned['canoe:sea']).toBe(undefined as unknown as string);
  });

  test('after the streak months no streak is needed: a break 10 days ago, and the Longship comes on win 195', async () => {
    seed(195, [10]); // 194 seeded wins and today's: the 195th
    const out = await winToday();
    expect(out.streak).toBe(10);
    const looks = await looksOf();
    expect(looks['longship:color']).toBe(TODAY);
    expect(looks['pirate:color']).toBe(undefined as unknown as string); // 30 more wins first
  });

  test('in the streak months a short streak holds the next boat back, even with plenty of wins', async () => {
    seed(20, [10]); // 20 wins, a break 10 days ago: a 10-day streak today
    await winToday();
    const looks = await looksOf();
    expect(looks['raft:color'] !== undefined).toBe(true);                  // 10 days in a row, before the break
    expect(looks['gondola:color']).toBe(undefined as unknown as string);  // needs 14 days in a row
  });

  test('earned looks stay after the streak breaks, and wins never reset', async () => {
    seed(40);
    await winToday();
    for (const k of Object.keys(storage)) if (k.startsWith('fog:v2:result:')) storage.removeItem(k); // every result gone
    const { streak, looksEarned } = await api.loadProgress(TODAY);
    expect(streak).toBe(0);
    expect(looksEarned['houseboat:color']).toBe(addDays(TODAY, -11)); // reached on day 30 of the 41
  });

  test('past days played later count for nothing here', async () => {
    for (let i = 1; i <= 10; i++) { const day = addDays(TODAY, -i); devSeedResult({ dateKey: day, mode: 'hard', status: 'won', guesses: 4, rounds: 1, hints: 0, playedOn: TODAY }); }
    expect((await api.loadProgress(TODAY)).wins).toEqual({ bay: 0, sea: 0 });
  });

  test('year 2 follows on, 18 wins apart: the gold Paper boat on Bay win 378, the gold Kayak not yet', async () => {
    seed(377);
    await winToday();
    const looks = await looksOf();
    expect(looks['galleon:color'] !== undefined).toBe(true);
    expect(looks['paper:gold']).toBe(TODAY);
    expect(looks['kayak:gold']).toBe(undefined as unknown as string);
    expect(Object.keys(looks).some((k) => k.endsWith(':jewel'))).toBe(false);
  });

  test('the Open Sea runs a day behind the Bay: the Bay Canoe on win 7, the Open Sea one on win 8', async () => {
    seed(6);
    seed(6, [], 'hard');
    await winToday('easy');
    await winToday('hard');
    const looks = await looksOf();
    expect(looks['canoe:color']).toBe(TODAY);
    expect(looks['canoe:sea']).toBe(undefined as unknown as string);
  });

  test('a win card only lists the looks its own game earned', async () => {
    seed(6);
    seed(7, [], 'hard');
    await winToday('easy');
    await winToday('hard');
    const { looksEarnedBy } = await api.loadProgress(TODAY);
    expect(looksEarnedBy['canoe:color']).toBe(`${TODAY}:easy`);
    expect(looksEarnedBy['canoe:sea']).toBe(`${TODAY}:hard`);
  });

  test('older saves carry over: boats keep their colors, old second-year colors become the Open Sea look', async () => {
    // An old save (v1 keys), moved to v2 the first time the game opens it.
    storage.setItem('fog:badges', JSON.stringify({ paper: '2026-01-01', rowboat: '2026-01-03' }));
    storage.setItem('fog:years', JSON.stringify({ paper: 2 }));
    const looks = await looksOf();
    expect(looks['paper:color']).toBe('2026-01-01');
    expect(looks['paper:sea']).toBe('2026-01-01');
    expect(looks['rowboat:sea']).toBe(undefined as unknown as string);
  });
});

describe('the year\'s cups (rules/cups.ts)', () => {
  test('364 Bay wins: not yet', async () => {
    seed(363);
    await winToday('easy');
    expect((await api.loadProgress(TODAY)).cups).toEqual({});
  });
  test('the 365th Bay win wins the silver Bay cup, today, by that game', async () => {
    seed(364);
    await winToday('easy');
    const { cups } = await api.loadProgress(TODAY);
    expect(cups['bay:1']).toEqual({ on: TODAY, by: `${TODAY}:easy` });
    expect(cups['sea:1']).toBe(undefined as unknown as { on: string; by: string });
  });
  test('two years: the 730th win fills the cup (the 365th, caught up, is dated its own day); the second galleon came at 720', async () => {
    seed(729);
    await winToday('easy');
    const { cups, looksEarned } = await api.loadProgress(TODAY);
    expect(cups['bay:2']).toEqual({ on: TODAY, by: `${TODAY}:easy` });
    expect(cups['bay:1'].on < TODAY && cups['bay:1'].by === '').toBe(true);
    expect(looksEarned['galleon:gold'] < TODAY).toBe(true);
  });
});

describe('streak repairs', () => {
  test('a repair that reaches a new boat returns it, so the card can say so', async () => {
    seed(10, [1]); // 9 days played, yesterday missed: one repair (day 4) covers it
    const offer = (await progress()).repairOffer!;
    expect(offer.missedDays).toBe(1);
    const out = await api.useRepair(TODAY);
    expect(out.streak).toBe(offer.streakAfter);
    expect(out.newBadges.length).toBeGreaterThan(0); // seeded days earned nothing yet, so the mended streak does
    expect(out.newBadges.includes('paper')).toBe(true);
  });

  test('missed yesterday and the day before: a repair is offered for 2 days', async () => {
    seed(50, [1, 2]); // 48 days played: repairs from days 4, 25 and 40, each mends 1 day
    const { repairOffer, repairs } = await api.loadProgress(TODAY);
    expect(repairs.ones).toBe(3);
    expect(repairOffer!.missedDays).toBe(2);
    expect(repairOffer!.streakAfter).toBe(48);
  });

  test('after 60 days played, repairs retire: none to use, no offer, and every unused one became a golden Spyglass', async () => {
    seed(70, [1, 2]); // 68 days played, all 3 repairs unused
    const p = await api.loadProgress(TODAY);
    expect(p.repairs).toEqual({ ones: 0, threes: 0 });
    expect(p.repairOffer).toBe(null);
    expect(p.repairsDone).toBe(true);
    expect(p.nextRepairIn).toBe(null);
    const streakBoats = BADGES.filter((b) => b.days !== null && p.badges[b.kind]).length;
    expect(p.goldenSpyglasses).toBe(streakBoats * 2 + 3);
  });

  test('only one repair for a 2-day gap: no offer', async () => {
    seed(12, [1, 2]); // 10 days played: one repair (day 4), not enough
    expect((await api.loadProgress(TODAY)).repairOffer).toBe(null);
  });

  test('a gap too big for the repairs in hand: no offer, streak starts over', async () => {
    seed(15, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const out = await winToday();
    expect(out.streak).toBe(1);
    expect((await api.loadProgress(TODAY)).repairOffer).toBe(null);
  });
});

describe('Reset today (dev bar)', () => {
  test('win, reset, win again: the same boats come back, nothing doubled', async () => {
    seed(2);
    const first = await winToday();
    expect(first.newBadges).toEqual(['paper', 'kayak', 'rowboat']); // the Paper boat and Kayak dated the seeded days
    resetToday(TODAY);
    const after = (await progress()).badges;
    expect(after.rowboat === undefined).toBe(true);                // today's comes back off
    expect(!!after.paper && !!after.kayak).toBe(true);             // the earlier days' stay
    const again = await winToday();
    expect(again.newBadges).toEqual(['rowboat']);
  });

  test('reset also takes back looks and the cup earned today', async () => {
    seed(364, [], 'hard');
    await winToday('hard');
    resetToday(TODAY);
    expect((await api.loadProgress(TODAY)).cups).toEqual({});
    await winToday('hard');
    expect((await api.loadProgress(TODAY)).cups['sea:1'].on).toBe(TODAY);
  });
});

describe('the albatross', () => {
  test('every ship right, every spot wrong: sighted, and counted once per game', async () => {
    const { puzzleForDate, score } = await import('../rules/game');
    // Find a day whose fleet can be shuffled so every ship is in the wrong spot.
    let day = TODAY, shuffled: number[] = [];
    for (let i = 0; i < 400; i++) {
      day = addDays(TODAY, i);
      const { code } = puzzleForDate(day, 'easy');
      const r = [code[1], code[2], code[3], code[0]];
      const f = score(r, code);
      if (f.exact === 0 && f.near === 4) { shuffled = r; break; }
    }
    expect(shuffled.length).toBe(4);
    const first = await api.submitGuess(newGame(day, 'easy'), shuffled);
    expect(first.albatross).toBe(1);
    // A second one in the same game is still the same sighting (one game can't count twice).
    const again = await api.submitGuess(newGame(day, 'easy'), shuffled);
    expect(again.albatross).toBe(1);
    // One in another game counts again.
    const other = addDays(day, 1);
    const { code } = puzzleForDate(other, 'easy');
    const perms = (xs: number[]): number[][] => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
    const g = perms(code).find((p) => score(p, code).exact === 0);
    if (g) {
      expect((await api.submitGuess(newGame(other, 'easy'), g)).albatross).toBe(2);
      expect((await api.loadProgress(TODAY)).albatrossCount).toBe(2);
    }
  });
  test('practice shows it for fun (0) but never counts it', async () => {
    // Find a practice fleet where moving every ship one spot over gives every ship right, every spot wrong.
    const { puzzleForDate } = await import('../rules/game');
    let key = '';
    let guess: number[] = [];
    for (let i = 0; i < 500 && !key; i++) {
      const { code } = puzzleForDate(`practice-${i}`, 'practice', 4);
      const g = [code[1], code[2], code[3], code[0]];
      if (g.every((ship, spot) => ship !== code[spot])) { key = `practice-${i}`; guess = g; }
    }
    const out = await api.submitGuess(newGame(key, 'practice', [], BAY_SIZE), guess);
    expect(out.albatross).toBe(0);
    expect((await api.loadProgress(TODAY)).albatrossCount).toBe(0);
  });
});

describe('practice Bay rows', () => {
  // Practice under each ship at 4 spots has 5 rows (one more than its spots, like the Bay: rules/practice.ts).
  // Plays practice-1: four guesses that miss, then the given last guess.
  async function playFive(last: 'right' | 'wrong') {
    const { puzzleForDate } = await import('../rules/game');
    const key = 'practice-1';
    const { code } = puzzleForDate(key, 'practice', 4);
    const miss = code.map((ship) => (ship + 1) % 5);
    let state = newGame(key, 'practice', [], BAY_SIZE);
    for (let i = 0; i < 5; i++) {
      const guess = i === 4 && last === 'right' ? code : miss;
      const out = await api.submitGuess(state, guess);
      state = { ...state, guesses: [...state.guesses, guess], status: out.status };
    }
    return state;
  }
  test('a 5th wrong guess ends the game', async () => {
    expect((await playFive('wrong')).status).toBe('lost');
  });
  test('winning on the 5th guess is a win, and the board stays at 5 rows', async () => {
    const state = await playFive('right');
    expect(state.status).toBe('won');
    expect(boardRows(state)).toBe(5);
  });
});

describe('score', () => {
  test('hints add to the score, and creatures are sighted by score', async () => {
    // Won in 3 guesses with 2 hints: score 5, so it counts as an octopus (5), not a manta ray (3).
    await api.recordResult({ ...finished('won'), hintsUsed: 2 }, TODAY);
    const stats = await api.loadStats();
    expect(stats.you.easy.average).toBe(3);
    expect(stats.you.easy.hints).toBe(2);
    expect(stats.you.easy.score).toBe(5);
    expect(stats.sightings.easy[5]).toBe(1);
    expect(stats.sightings.easy[3]).toBe(undefined);
  });
});

describe('address add-ons (?seed=)', () => {
  test('skip=1,23 reads as days 1 and 23; junk is ignored', () => {
    expect(parseDays('1,23')).toEqual([1, 23]);
    expect(parseDays('2, x, 0, 5')).toEqual([2, 5]);
    expect(parseDays(null)).toEqual([]);
  });
  test('?seed=29 then a win today is a 30-day streak: the houseboat', async () => {
    seedDays(TODAY, 29, [], 'easy');
    const out = await winToday();
    expect(out.streak).toBe(30);
    expect(out.newBadges.includes('houseboat')).toBe(true);
  });
  test('?seed=5&skip=1,2 leaves a two-day gap', async () => {
    expect(seedDays(TODAY, 5, [1, 2], 'easy')).toBe(3);
    const out = await winToday();
    expect(out.streak).toBe(1);
  });
  test('seeded wins never pass the mode\'s guess limit', async () => {
    seedDays(TODAY, 200, [], 'easy');
    const days = Array.from({ length: 200 }, (_, i) => addDays(TODAY, -1 - i));
    const results = Object.values(await api.loadResults(days, 'easy')).filter((r): r is DayResult => !!r);
    expect(results.length).toBe(200);
    expect(results.every((r) => r.guesses >= 1 && r.guesses <= 6)).toBe(true);
  });
});

describe('restarting one mode today', () => {
  test('restart-today=easy forgets Easy, keeps Hard and the boat it earned', async () => {
    await winToday('easy');
    await winToday('hard');
    resetToday(TODAY, ['easy']);
    const day = await api.loadDay(TODAY);
    expect(day.easy).toBe(undefined);
    expect(day.hard?.status).toBe('won');
    expect((await api.loadProgress(TODAY)).badges.paper).toBe(TODAY);
  });
});

describe('the answer line in the console', () => {
  test('names the day and both fleets in color words', () => {
    const line = answerLine('2026-11-18');
    expect(line.startsWith('Wednesday, November 18. Bay: ')).toBe(true);
    expect(line.includes(' || Open Sea: ')).toBe(true);
  });
});

describe('spyglass', () => {
  // A Hard game today with one guess that has the first ship in the right spot.
  async function hardWithRightSpot(mode: 'hard' | 'practice' = 'hard'): Promise<GameState> {
    const { puzzleForDate } = await import('../rules/game');
    const key = mode === 'hard' ? TODAY : 'practice-9';
    const { code } = puzzleForDate(key, mode);
    const other = (code[0] + 1) % 6;
    const guess = [code[0], other, other, other, other];
    const game = { ...newGame(key, mode), perSpot: false };
    const fb = await api.submitGuess(game, guess);
    return { ...game, guesses: [guess], feedback: [fb.feedback] };
  }

  test('2 golden Spyglasses come with every new boat', async () => {
    await winToday(); // paper boat
    expect((await api.loadProgress(TODAY)).goldenSpyglasses).toBe(2);
  });
  test('golden ones cost 0; once they run out each one costs 2', async () => {
    await winToday('easy'); // paper boat: 2 golden
    let game = await hardWithRightSpot();
    // Each use moves the game on, like the reducer does (one more Spyglass used).
    const next = (g: GameState) => ({ ...g, spyglasses: (g.spyglasses ?? 0) + 1 });
    const first = await api.useSpyglass(game, TODAY);
    expect(first?.cost).toBe(0);
    expect(first?.golden).toBe(true);
    game = next(game);
    await api.useSpyglass(game, TODAY);
    game = next(game);
    const third = await api.useSpyglass(game, TODAY);
    expect(third?.cost).toBe(2);
    expect(third?.golden).toBe(false);
    expect((await api.loadProgress(TODAY)).goldenSpyglasses).toBe(0);
  });
  test('a double tap (the same use twice) spends one golden Spyglass, not two', async () => {
    await winToday('easy'); // 2 golden
    const game = await hardWithRightSpot();
    await api.useSpyglass(game, TODAY);
    await api.useSpyglass(game, TODAY);
    expect((await api.loadProgress(TODAY)).goldenSpyglasses).toBe(1);
  });
  test('it shows a ship that really is in the right spot', async () => {
    const { puzzleForDate } = await import('../rules/game');
    const used = await api.useSpyglass(await hardWithRightSpot(), TODAY);
    expect(used?.spot).toBe(0);
    expect(used?.ship).toBe(puzzleForDate(TODAY, 'hard').code[0]);
  });
  test('needs a right-spot ship first, and never works in Easy', async () => {
    const empty = { ...newGame(TODAY, 'hard'), perSpot: false };
    expect((await api.checkSpyglass(empty)).available).toBe(false);
    expect((await api.checkSpyglass(newGame(TODAY, 'easy'))).allowed).toBe(false);
  });
  test('Practice never spends golden ones; it always costs 2', async () => {
    await winToday(); // 2 golden
    const used = await api.useSpyglass(await hardWithRightSpot('practice'), TODAY);
    expect(used?.cost).toBe(2);
    expect((await api.loadProgress(TODAY)).goldenSpyglasses).toBe(2);
  });
  test("its points raise the score, but it never costs a guess", async () => {
    // 6 guesses + 1 regular spyglass (2) = score 8, and the game is still on with guesses left.
    const { puzzleForDate } = await import('../rules/game');
    const code = puzzleForDate(TODAY, 'hard').code;
    const wrong = code.map((c) => (c + 1) % 6);
    const busy = { ...newGame(TODAY, 'hard'), perSpot: false, guesses: new Array(6).fill(wrong), spyglasses: 3, spyglassPoints: 6 };
    expect((await api.submitGuess(busy, wrong)).status).toBe('playing'); // guess 7 of 10: still playing
    const s = { ...finished('won', 'hard'), guesses: new Array(6).fill([0, 0, 0, 0, 0]), spyglasses: 1, spyglassPoints: 2 };
    await api.recordResult(s, TODAY);
    const stats = await api.loadStats();
    expect(stats.you.hard.score).toBe(8);
    expect(stats.sightings.hard[8]).toBe(1);
  });
  test('Reset today gives back golden Spyglasses used today', async () => {
    await winToday('easy');
    await api.useSpyglass(await hardWithRightSpot(), TODAY);
    resetToday(TODAY, ['hard']);
    expect((await api.loadProgress(TODAY)).goldenSpyglasses).toBe(2);
  });
});

describe('adding repairs (?add-repairs=, ?add-long-repairs=)', () => {
  test('added repairs show up in the stock', async () => {
    const { addRepairs } = await import('./api');
    addRepairs(2, 1);
    const p = await api.loadProgress(TODAY);
    expect(p.repairs.ones).toBe(2);
    expect(p.repairs.threes).toBe(1);
  });
});

describe('next unplayed day', () => {
  test('the oldest past day not played in that mode', async () => {
    const { LAUNCH_DATE } = await import('../rules/game');
    expect(await api.nextUnplayed('easy', TODAY)).toBe(LAUNCH_DATE);
    await api.recordResult({ ...finished('won'), dateKey: LAUNCH_DATE }, TODAY);
    const next = await api.nextUnplayed('easy', TODAY);
    expect(next !== LAUNCH_DATE && next !== null).toBe(true);
    expect(await api.nextUnplayed('hard', TODAY)).toBe(LAUNCH_DATE);
  });
});

describe('hints include spyglass points', () => {
  test('the Hints average counts Lookouts and paid spyglasses', async () => {
    await api.recordResult({ ...finished('won', 'hard'), hintsUsed: 1, spyglasses: 1, spyglassPoints: 2 }, TODAY);
    const stats = await api.loadStats();
    expect(stats.you.hard.hints).toBe(3);
    expect(stats.you.hard.score).toBe((stats.you.hard.average ?? 0) + 3);
  });
});

describe('the nautilus and the compass', () => {
  test('the Bay and the Open Sea won with the same score on one day: a nautilus, counted', async () => {
    await winToday('easy');
    const out = await winToday('hard'); // both in 3 guesses, no hints
    expect(out.nautilus).toBe(1);
    const p = await api.loadProgress(TODAY);
    expect([p.nautilus, p.nautilusCount]).toEqual([TODAY, 1]);
  });

  test('different scores, or a loss: no nautilus', async () => {
    await winToday('easy');
    const hard = { ...finished('won', 'hard'), hintsUsed: 1 }; // score 4 vs 3
    expect((await api.recordResult(hard, TODAY)).nautilus).toBe(undefined as unknown as number);
    expect((await api.loadProgress(TODAY)).nautilusCount).toBe(0);
  });

  test('the Bay took more guesses than the Open Sea: a crab, counted; the reverse gets nothing', async () => {
    const four = (mode: DailyMode) => { const f = finished('won', mode); return { ...f, guesses: [...f.guesses, f.guesses[0]] }; };
    await api.recordResult(four('easy'), TODAY); // Bay in 4
    const out = await winToday('hard');           // Open Sea in 3
    expect(out.crab).toBe(1);
    expect(out.nautilus).toBe(undefined as unknown as number);
    expect([(await api.loadProgress(TODAY)).crab, (await api.loadProgress(TODAY)).crabCount]).toEqual([TODAY, 1]);
    storage.clear();
    await winToday('easy');
    expect((await api.recordResult(four('hard'), TODAY)).crab).toBe(undefined as unknown as number);
  });

  test('the crab pairs morning with morning and noon with noon', async () => {
    const four = (mode: DailyMode) => { const f = finished('won', mode); return { ...f, guesses: [...f.guesses, f.guesses[0]] }; };
    await api.recordResult(four('easy'), TODAY);                                     // morning Bay in 4
    expect((await api.recordResult(finished('won', 'hard-noon'), TODAY)).crab).toBe(undefined as unknown as number); // noon Open Sea in 3: not its pair
    await api.recordResult(four('easy-noon'), TODAY);                                // noon Bay in 4: now the noon pair has one
    expect((await api.loadProgress(TODAY)).crabCount).toBe(1);
  });
  test('a hint does not buy a crab: guesses only', async () => {
    await winToday('easy');
    const out = await api.recordResult({ ...finished('won', 'hard'), hintsUsed: 2 }, TODAY);
    expect(out.crab).toBe(undefined as unknown as number);
  });

  test('a win after Keep trying: a hermit crab, once per game', async () => {
    await api.recordResult(finished('lost'), TODAY);
    const kept = { ...finished('won'), tries: [3] } as GameState;
    expect((await api.recordResult(kept, TODAY)).hermit).toBe(1);
    expect((await api.recordResult(kept, TODAY)).hermit).toBe(1);
    const p = await api.loadProgress(TODAY);
    expect([p.hermit, p.hermitCount, p.streak]).toEqual([TODAY, 1, 0]);
  });

  test('the compass is found once', async () => {
    expect(await api.findCompass(TODAY)).toBe(true);
    expect(await api.findCompass(TODAY)).toBe(false);
    expect((await api.loadProgress(TODAY)).compass).toBe(TODAY);
  });
});

describe('barnacle, starfish, sand dollar, lobsters, walruses', () => {
  const extras = async () => (await api.loadProgress(TODAY)).extras;
  // A guess with every ship of the answer, none in its spot (an albatross), or null if there isn't one.
  function albatrossFor(code: Ship[]): Ship[] | null {
    const perms = (xs: Ship[]): Ship[][] => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
    return perms(code).find((p) => p.every((ship, i) => ship !== code[i])) ?? null;
  }

  test('an albatross on the very first guess: a lobster, red in the Bay and blue in the Open Sea, counted', async () => {
    let checked = 0;
    for (const mode of ['easy', 'hard'] as DailyMode[]) {
      const code = puzzleForDate(TODAY, mode).code;
      const guess = albatrossFor(code);
      if (!guess) continue; // a fleet of one ship type can't make an albatross
      checked++;
      const out = await api.submitGuess(newGame(TODAY, mode), guess);
      expect(out.lobster).toBe(1);
      expect((await extras())[mode === 'hard' ? 'bluelobster' : 'lobster'].count).toBe(1);
      // Not on a later guess.
      const later = { ...newGame(TODAY, mode), guesses: [code.map(() => code[0])], feedback: [] } as GameState;
      expect((await api.submitGuess(later, guess)).lobster).toBe(undefined as unknown as number);
    }
    expect(checked).toBeGreaterThan(0);
  });

  test("a lobster is dated the day it happened, from the game's one source of today", async () => {
    const { setTodayForTests } = await import('./today');
    const mode: DailyMode = 'easy';
    let day = TODAY, guess: Ship[] | null = null;
    for (let i = 1; i < 60 && !guess; i++) { day = addDays(TODAY, -i); guess = albatrossFor(puzzleForDate(day, mode).code); }
    setTodayForTests(TODAY);
    await api.submitGuess(newGame(day, mode), guess!); // a past day's game, played today
    setTodayForTests(null);
    expect((await extras()).lobster.first).toBe(TODAY);
    expect((await api.loadProgress(TODAY)).albatross).toBe(TODAY);
  });

  test('a win on the very last row: a walrus (Bay) or a pink walrus (Open Sea), counted', async () => {
    for (const mode of ['easy', 'hard'] as DailyMode[]) {
      const f = finished('won', mode);
      const out = await api.recordResult({ ...f, guesses: new Array(MODES[mode].maxGuesses).fill(f.guesses[0]) }, TODAY);
      expect(out.walrus).toBe(1);
    }
    const x = await extras();
    expect([x.walrus.count, x.pinkwalrus.count]).toEqual([1, 1]);
    storage.clear();
    expect((await winToday('easy')).walrus).toBe(undefined as unknown as number); // 3 of 6 rows
  });

  test('a practice win far past its rows brings a sea urchin, once a game; nearer ones count nothing', async () => {
    const practice = (perSpot: boolean, hints: number, dateKey = 'practice-1'): GameState =>
      ({ ...newGame(dateKey, 'practice', [], { perSpot, slots: 4 }), status: 'won', guesses: [[0, 0, 0, 0], [0, 0, 0, 0]], hintsUsed: hints });
    await api.recordResult(practice(true, 6), TODAY);            // score 8: the anglerfish, not counted
    expect((await extras()).urchin.count).toBe(0);
    await api.recordResult(practice(true, 8), TODAY);            // score 10: the lavender urchin
    await api.recordResult(practice(true, 9), TODAY);            // the same game again: still one
    await api.recordResult(practice(false, 13, 'practice-2'), TODAY); // totals, score 15: the coral urchin
    expect([(await extras()).urchin.count, (await extras()).coralurchin.count]).toEqual([1, 1]);
  });

  test("a practice win puts its animal in the practice chest, the first time, with the score that brought it", async () => {
    const practice = (hints: number, dateKey: string): GameState =>
      ({ ...newGame(dateKey, 'practice', [], { perSpot: false, slots: 5 }), status: 'won', guesses: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], hintsUsed: hints });
    await api.recordResult(practice(4, 'practice-1'), TODAY);              // totals, score 6: the sailfish
    await api.recordResult(practice(4, 'practice-2'), addDays(TODAY, 1)); // found again later: still the first
    expect(loadPracticeChest()).toEqual({ 'hard:sailfish': { score: 6, on: TODAY } });
  });

  test('a practice win with Mentor keeps no animal', async () => {
    const game: GameState = { ...newGame('practice-1', 'practice', [], { perSpot: false, slots: 5 }), status: 'won', guesses: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], hintsUsed: 4, mentored: true };
    await api.recordResult(game, TODAY);
    expect(loadPracticeChest()).toEqual({});
  });

  test('a daily loss: the buttercup urchin comes, once a game, whatever happens after', async () => {
    expect((await api.recordResult(finished('lost'), TODAY)).buttercup).toBe(1);
    await api.recordResult({ ...finished('lost'), tries: [6] } as GameState, TODAY); // the same game's Keep trying: still one
    expect((await api.recordResult(finished('lost', 'hard'), TODAY)).buttercup).toBe(2); // the Open Sea's loss: another
    expect((await extras()).buttercupurchin.count).toBe(2);
  });
  test('a win brings no buttercup urchin, and nor does a Replay lost after the win', async () => {
    expect((await api.recordResult(finished('won'), TODAY)).buttercup).toBe(undefined as unknown as number);
    await api.recordResult({ ...finished('lost'), rounds: 2 }, TODAY); // the win is the game that counts
    expect((await extras()).buttercupurchin.count).toBe(0);
  });

  test('the orca, seen in the harbor: saved once a game, never from practice', async () => {
    await api.sightOrca!(finished('won', 'hard'), TODAY);
    await api.sightOrca!(finished('won', 'hard'), TODAY); // the same game again: still one
    await api.sightOrca!({ ...finished('won', 'hard'), mode: 'practice' } as GameState, TODAY);
    expect((await extras()).orca).toEqual({ first: TODAY, count: 1 });
  });

  test('lost the first Keep trying too: a barnacle, once ever (not for the first loss alone)', async () => {
    expect((await api.recordResult(finished('lost'), TODAY)).barnacle).toBe(undefined as unknown as boolean);
    const again = { ...finished('lost'), tries: [6] } as GameState;
    expect((await api.recordResult(again, TODAY)).barnacle).toBe(true);
    expect((await api.recordResult(again, TODAY)).barnacle).toBe(undefined as unknown as boolean);
    expect((await extras()).barnacle.count).toBe(1);
  });

  test('five Bay wins in Past games: a starfish, once; five Open Sea: a sand dollar', async () => {
    const past = (i: number, mode: DailyMode) => {
      const s = newGame(addDays(TODAY, -i), mode);
      const row = new Array(s.current.length).fill(0);
      return { ...s, status: 'won', guesses: [row, row], feedback: [], answer: row } as GameState;
    };
    for (let i = 1; i <= 4; i++) expect((await api.recordResult(past(i, 'easy'), TODAY)).starfish).toBe(undefined as unknown as boolean);
    await winToday('easy'); // today's own win isn't a Past game
    expect((await api.recordResult(past(5, 'easy'), TODAY)).starfish).toBe(true);
    expect((await api.recordResult(past(6, 'easy'), TODAY)).starfish).toBe(undefined as unknown as boolean);
    for (let i = 1; i <= 5; i++) await api.recordResult(past(i, 'hard'), TODAY);
    const x = await extras();
    expect([x.starfish.count, x.sanddollar.count]).toEqual([1, 1]);
  });
});

describe('catch-up and the silver compass', () => {
  test('opening the game hands out boat looks already earned but never awarded', async () => {
    await winToday('easy');
    // Pretend the Bay paper boat look was never handed out (a boat added after the win, say).
    const key = 'paper:color';
    expect(storage.getItem(`fog:v2:look:${key}`) !== null).toBe(true);
    storage.removeItem(`fog:v2:look:${key}`);
    expect((await api.loadProgress(TODAY)).looksEarned[key]).toBe(TODAY);
  });

  test('the gold and silver compasses are found once each', async () => {
    expect(await api.findCompass(TODAY, 'silver')).toBe(true);
    expect(await api.findCompass(TODAY, 'silver')).toBe(false);
    expect(api.hasCompass!('gold')).toBe(false);
    expect(await api.findCompass(TODAY)).toBe(true);
    const p = await api.loadProgress(TODAY);
    expect([p.compass, p.silverCompass]).toEqual([TODAY, TODAY]);
  });
});

describe('no shortcuts', () => {
  test('Replay mid-game: the guesses before it still count in the score', async () => {
    const f = finished('won');
    const out = { ...f, guesses: [f.guesses[0]], earlierGuesses: 4, rounds: 2 } as GameState; // 4 guesses, Replay, then 1
    await api.recordResult(out, TODAY);
    expect((await resultOf())?.guesses).toBe(5);
  });

  test('the catch-up hands out a look once: opening the game again changes nothing', async () => {
    await winToday('easy');
    const first = (await api.loadProgress(TODAY)).looksEarned;
    const again = (await api.loadProgress(TODAY)).looksEarned;
    expect(again).toEqual(first);
  });
});

describe('the No match plane', () => {
  test('flies the first 3 times in all, then stops, and the card says Off at the same moment', async () => {
    const { planeMayFly, notePlaneFlight, planeIsOn } = await import('./api');
    expect(planeIsOn()).toBe(true);
    notePlaneFlight('bay'); notePlaneFlight('sea');
    expect(planeMayFly('practice-bay')).toBe(true);
    expect(planeIsOn()).toBe(true);
    notePlaneFlight('practice-bay');
    for (const b of ['bay', 'sea', 'practice-bay', 'practice-sea'] as const) expect(planeMayFly(b)).toBe(false);
    expect(planeIsOn()).toBe(false); // the card and the plane agree
  });
  test("the player's choice wins: on always flies, off never does", async () => {
    const { planeMayFly, notePlaneFlight, planeIsOn, setPlaneChoice } = await import('./api');
    setPlaneChoice('off');
    expect(planeMayFly('bay')).toBe(false);
    expect(planeIsOn()).toBe(false);
    for (let i = 0; i < 5; i++) notePlaneFlight('bay');
    setPlaneChoice('on');
    expect(planeMayFly('bay')).toBe(true);
    expect(planeIsOn()).toBe(true);
  });
});

describe('Harbor light (Light / Dark / Auto)', () => {
  test('Auto is the default; Light and Dark are saved; Auto follows the device', async () => {
    const { currentLook, isDark, setLook } = await import('./look');
    expect(currentLook()).toBe('auto');
    expect(isDark('dark')).toBe(true);
    expect(isDark('light')).toBe(false);
    expect(isDark('auto')).toBe(false); // no dark device setting here
    setLook('dark');
    expect(currentLook()).toBe('dark');
    expect(isDark()).toBe(true);
    setLook('light');
    expect(isDark()).toBe(false);
  });
});

describe('a finished day whose board is not on this device', () => {
  test('opens as a Replay: a fresh board, and the first game still counts', async () => {
    seed(3);
    const day = addDays(TODAY, -2);
    const game = await api.loadGame(day, 'easy');
    expect(game.guesses).toEqual([]);
    expect(game.rounds).toBe(2);
    expect(game.earlierGuesses).toBe(4);
    expect((await api.loadDay(day)).easy?.guesses).toBe(4);
  });
  test('a day never played opens as a plain fresh game', async () => {
    const game = await api.loadGame(addDays(TODAY, -2), 'easy');
    expect(game.rounds).toBe(1);
  });
});

describe('the Lookout', () => {
  test('skips ships a row with no anchors already ruled out, and runs out when none are left', async () => {
    const game = newGame('2026-12-30', 'hard');
    const { code } = puzzleForDate('2026-12-30', 'hard');
    const ships = MODES.hard.ships;
    const notIn = [...Array(ships).keys()].filter((s) => !code.includes(s)) as Ship[];
    const first = await api.askHint(game);
    expect(first).toBe(notIn[0]);
    // a row of only that ship found nothing: the Lookout names the next one
    const row = Array(code.length).fill(notIn[0]) as Ship[];
    const shown = { ...game, guesses: [row], feedback: [{ exact: 0, near: 0 }] };
    expect(await api.askHint(shown)).toBe(notIn[1] ?? null);
    const all = { ...game, guesses: notIn.map((s) => Array(code.length).fill(s) as Ship[]), feedback: notIn.map(() => ({ exact: 0, near: 0 })) };
    expect(await api.askHint(all)).toBe(null);
  });
});
