import { describe, expect, test } from 'vitest';
import { RECENT_DAYS, SAVE_CODE_PREFIX, SaveCodeError, packSave, recentGames, unpackSave } from './saveCode';
import { finishedGame } from './scenarios.testkit';
import { newGame } from '../rules/reducer';
import { puzzleForDate, score, scoreSpots } from '../rules/game';
import type { GameState } from '../model/game';
import { BitReader, BitWriter, fromLetters, toLetters } from './saveCodeBits';
import { moveToV2 } from './migrate';
import { readRecord } from './record';
import { memoryStore } from './store';
import { emptyRecord } from '../rules/progress';
import { BADGES } from '../rules/badges';
import { realLocalSave } from '../model/fixtures/realLocalSave';
import type { PlayerRecord } from '../model/player';
import type { SaveBundle } from './saveCode';

const PREFS = { look: 'storm', descriptions: 'off', carry: true, notesTip: false, winsSeen: 58 } as const;

// The real test save, moved to today's layout and read as the game reads it.
function realRecord(): PlayerRecord {
  const store = memoryStore(Object.fromEntries(Object.entries(realLocalSave).map(([k, v]) => [k.slice(4), v])));
  moveToV2(store, '2026-12-06');
  return readRecord(store).record;
}

// A year of play: most days both games, a few lost, some hints and late plays, sightings, every boat and look.
function yearRecord(): PlayerRecord {
  const rec = emptyRecord();
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const day = (n: number) => new Date(Date.UTC(2026, 11, 5) + n * 86_400_000).toISOString().slice(0, 10);
  for (let n = 0; n < 365; n++) {
    for (const mode of ['easy', 'hard'] as const) {
      if (rand() > 0.88) continue;
      const late = rand() < 0.03;
      rec.results[`${day(n)}:${mode}`] = {
        dateKey: day(n), mode, status: rand() < 0.92 ? 'won' : 'lost', guesses: 3 + Math.floor(rand() * (mode === 'easy' ? 4 : 6)),
        rounds: rand() < 0.03 ? 2 : 1, hints: rand() < 0.06 ? 1 : 0, playedOn: late ? day(n + 1) : day(n),
      };
      if (rand() < 0.08) rec.sightings[rand() < 0.5 ? 'albatross' : 'starfish'].push({ game: `${day(n)}:${mode}`, on: day(n) });
    }
  }
  BADGES.forEach((b, i) => {
    rec.boats[b.kind] = day(i * 15);
    rec.looks[`${b.kind}:color`] = { on: day(i * 15), by: `${day(i * 15)}:easy` };
    rec.looks[`${b.kind}:sea`] = { on: day(i * 15 + 2), by: `${day(i * 15 + 2)}:hard` };
  });
  rec.repairs.push({ on: day(40), days: [day(37), day(38)], cost: { ones: 0, threes: 1 } });
  rec.golden.push({ on: day(90), game: `${day(90)}:hard` });
  rec.finds.gold = day(120);
  rec.sailsIn.paper = 'sea';
  rec.sailsIn.galleon = 'color';
  return rec;
}

// The same record whatever order its lists came in (the code keeps things in day order).
function canon(rec: PlayerRecord): unknown {
  const byText = (a: unknown, b: unknown) => JSON.stringify(a).localeCompare(JSON.stringify(b));
  const sortKeys = (v: unknown): unknown => Array.isArray(v) ? v.map(sortKeys)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sortKeys(x)])) : v;
  return sortKeys({
    ...rec,
    sightings: Object.fromEntries(Object.entries(rec.sightings).map(([k, list]) => [k, [...list].sort(byText)])),
    repairs: [...rec.repairs].sort(byText),
    golden: [...rec.golden].sort(byText),
  });
}
const roundTrip = (bundle: SaveBundle) => unpackSave(packSave(bundle).code);

describe('bits and letters', () => {
  test('numbers come back as written, small ones in few bits', () => {
    const w = new BitWriter().count(0).count(1).count(300).signed(-5).signed(7).bits(5, 3).flag(true);
    const r = new BitReader(w.finish());
    expect([r.count(), r.count(), r.count(), r.signed(), r.signed(), r.bits(3), r.flag()]).toEqual([0, 1, 300, -5, 7, 5, true]);
  });
  test('any bytes survive the letters', () => {
    for (const len of [0, 1, 2, 3, 4, 5, 31]) {
      const bytes = Uint8Array.from({ length: len }, (_, i) => (i * 97 + 13) & 0xff);
      expect([...fromLetters(toLetters(bytes))]).toEqual([...bytes]);
    }
  });
  test('the letters need no escaping', () => {
    expect(toLetters(Uint8Array.from([251, 255, 191, 62]))).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe('the save code', () => {
  test('the real test save comes back the same, settings included', () => {
    const record = realRecord();
    const back = roundTrip({ record, prefs: PREFS, games: {} });
    expect(canon(back.record)).toEqual(canon(record));
    expect(back.prefs).toEqual(PREFS);
  });

  test('a year of play comes back the same', () => {
    const record = yearRecord();
    expect(canon(roundTrip({ record, prefs: null, games: {} }).record)).toEqual(canon(record));
  });

  test('an empty save comes back empty', () => {
    expect(canon(roundTrip({ record: emptyRecord(), prefs: null, games: {} }).record)).toEqual(canon(emptyRecord()));
  });

  test('stays short: the real save and a year of play', () => {
    const real = packSave({ record: realRecord(), prefs: PREFS, games: {} }).code;
    const year = packSave({ record: yearRecord(), prefs: PREFS, games: {} }).code;
    expect(real.startsWith(SAVE_CODE_PREFIX)).toBe(true);
    expect(real).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(real.length).toBeLessThan(250);
    expect(year.length).toBeLessThan(1300);
  });

  test('spaces and line breaks from a note are ignored', () => {
    const { code } = packSave({ record: realRecord(), prefs: null, games: {} });
    const spaced = code.replace(/(.{40})/g, '$1\n  ');
    expect(canon(unpackSave(spaced).record)).toEqual(canon(realRecord()));
  });

  test('a cut-short, mistyped or wrong code is refused with a plain message', () => {
    const { code } = packSave({ record: realRecord(), prefs: null, games: {} });
    expect(() => unpackSave(code.slice(0, -10))).toThrow(SaveCodeError);
    const i = 20;
    expect(() => unpackSave(code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1))).toThrow(SaveCodeError);
    expect(() => unpackSave('hello')).toThrow(/doesn't look like/);
    expect(() => unpackSave('FOG1')).toThrow(SaveCodeError);
  });

  test('a kind the code does not know is reported, not lost quietly', () => {
    const record = emptyRecord();
    record.boats['spaceship'] = '2026-12-05';
    expect(packSave({ record, prefs: null, games: {} }).skipped).toEqual(['boat spaceship']);
  });
});

describe("the last week's rows", () => {
  const TODAY = '2026-12-26';
  const games = (): Record<string, GameState> => {
    const won = finishedGame('2026-12-24', 'easy', 'won', { wrong: 3, hints: 1 });
    won.ruledOut = [2];
    const lost = { ...finishedGame('2026-12-25', 'hard', 'lost', { tries: [10], spyglasses: 1, spyglassPoints: 2, rounds: 2, earlierGuesses: 4 }), revealed: true };
    lost.locked = [null, 3, null, null, null];
    lost.hintLog = [{ kind: 'pinned', spot: 1, ship: 3, row: 7 }]; // the won game has none: saved before hints had rows
    const playing = newGame(TODAY, 'hard');
    playing.guesses = [[0, 1, 2, 3, 4], [5, 5, 4, 4, 3]];
    playing.feedback = playing.guesses.map(() => ({ exact: 0, near: 0 })); // checked below against the real answer
    const old = finishedGame('2026-12-10', 'easy', 'won');
    return { '2026-12-24:easy': won, '2026-12-25:hard': lost, '2026-12-26:hard': playing, '2026-12-10:easy': old };
  };
  // What the code keeps of a game: everything but the feedback (scored again), notes and long-press marks.
  const kept = (g: GameState) => ({ key: `${g.dateKey}:${g.mode}`, guesses: g.guesses, status: g.status, answer: g.answer,
    revealed: g.revealed, hintsUsed: g.hintsUsed, ruledOut: g.ruledOut, rounds: g.rounds, earlierGuesses: g.earlierGuesses,
    spyglasses: g.spyglasses, spyglassPoints: g.spyglassPoints, locked: g.locked, tries: g.tries ?? [], hintLog: g.hintLog });

  test(`only games from the last ${RECENT_DAYS} days ride along`, () => {
    expect(Object.keys(recentGames(games(), TODAY)).sort()).toEqual(['2026-12-24:easy', '2026-12-25:hard', '2026-12-26:hard']);
  });

  test('their rows come back, with the marks scored again from the answer', () => {
    const recent = recentGames(games(), TODAY);
    const back = unpackSave(packSave({ record: realRecord(), prefs: null, games: recent }).code).games;
    for (const [key, g] of Object.entries(recent)) {
      expect(kept(back[key])).toEqual(kept(g));
      const answer = puzzleForDate(g.dateKey, g.mode).code;
      expect(back[key].feedback).toEqual(g.guesses.map((row) => ({ ...score(row, answer), spots: scoreSpots(row, answer) })));
    }
  });

  // These three games hold 26 rows (the lost Open Sea game kept trying for 10 more), about 3 letters a row.
  test('a week of rows adds a little, not a lot', () => {
    const without = packSave({ record: realRecord(), prefs: null, games: {} }).code.length;
    const withRows = packSave({ record: realRecord(), prefs: null, games: recentGames(games(), TODAY) }).code.length;
    expect(withRows - without).toBeLessThan(100);
  });
});
