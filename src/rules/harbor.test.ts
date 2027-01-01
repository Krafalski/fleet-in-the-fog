import { describe, expect, test } from 'vitest';
import { visitorFor } from './sightings';
import { dolphinsToday, harborScene, shoreFor, type HarborFacts } from './harbor';
import { addDays } from './dates';
import { STEPS, stepKey } from './badges';

const TODAY = '2026-12-19';
const GAME = `${TODAY}:easy`;
// A finished Bay win today with nothing earned yet; each test changes what it needs.
const facts = (over: Partial<HarborFacts> = {}): HarborFacts => ({
  game: GAME, mode: 'easy', today: TODAY, won: true, score: 4, sighted: 1, answer: [0, 1, 2, 3],
  looksEarned: {}, looksEarnedBy: {}, sightings: {}, streak: 5, daysPlayed: 5, repairedToday: false, logWins: 0, cups: {}, nextBuoy: null, guesses: 4, review: null, ...over,
});
// Looks earned (all on one day, by one game).
const looks = (keys: string[], on: string, by: string) => ({
  looksEarned: Object.fromEntries(keys.map((k) => [k, on])),
  looksEarnedBy: Object.fromEntries(keys.map((k) => [k, by])),
});
const bay = (n: number) => STEPS.filter((s) => s.track === 'bay').slice(0, n).map(stepKey);

describe('a win', () => {
  test('the fleet, and the animal for the score', () => {
    const cast = harborScene(facts({ score: 1 }));
    expect(cast.kind).toBe('win');
    if (cast.kind !== 'win') return;
    expect(cast.fleet).toEqual([0, 1, 2, 3]);
    expect(cast.animal).toBe('whale');
    expect(harborScene(facts({ score: 12 }))).toMatchObject({ animal: 'dumbo' }); // past the Bay's last row
  });
  test('how many times the animal has been sighted (at least this once)', () => {
    expect(harborScene(facts({ score: 4, sighted: 3 }))).toMatchObject({ animal: 'seahorse', sighted: 3 });
  });
  test('the day\'s visitor, by the puzzle\'s weekday', () => {
    expect(harborScene(facts())).toMatchObject({ visitor: visitorFor(GAME.split(':')[0]) });
    expect(harborScene(facts({ sighted: 0 }))).toMatchObject({ sighted: 1 });
  });
  test('the first win: the paper boat sails in, the kayak waits in the fog', () => {
    expect(harborScene(facts(looks(['paper:color'], TODAY, GAME)))).toMatchObject({
      pier: { kind: 'paper', look: 'color' }, arriving: true, next: { kind: 'kayak', look: 'color' },
    });
  });
  test('a win with no new boat: the newest boat is already docked', () => {
    expect(harborScene(facts(looks(bay(3), '2026-12-10', '2026-12-10:easy')))).toMatchObject({
      pier: { kind: 'rowboat' }, arriving: false, next: { kind: 'canoe' },
    });
  });
  test('the day after a boat came: reopening that game, the boat is docked', () => {
    expect(harborScene(facts({ ...looks(['paper:color'], '2026-12-18', '2026-12-18:easy'), game: '2026-12-18:easy' })))
      .toMatchObject({ pier: { kind: 'paper' }, arriving: false });
  });
  test('a Harbor log game: the newest boat docked, no new boat', () => {
    expect(harborScene(facts({ ...looks(bay(2), '2026-12-10', '2026-12-10:easy'), game: '2026-12-01:easy' })))
      .toMatchObject({ pier: { kind: 'kayak' }, arriving: false, next: { kind: 'rowboat' } });
  });
  test('the Open Sea harbor shows the Open Sea looks', () => {
    const sea = STEPS.filter((s) => s.track === 'sea').slice(0, 2).map(stepKey);
    const game = `${TODAY}:hard`;
    expect(harborScene(facts({ ...looks(sea, TODAY, game), game, mode: 'hard' }))).toMatchObject({
      pier: { kind: 'kayak', look: 'sea' }, arriving: true, next: { kind: 'rowboat', look: 'sea' },
    });
  });
  test('a first win in the Open Sea after many in the Bay: its own paper boat', () => {
    const game = `${TODAY}:hard`;
    expect(harborScene(facts({ ...looks(bay(5), '2026-12-10', '2026-12-10:easy'), game, mode: 'hard' })))
      .toMatchObject({ pier: null, next: { kind: 'paper', look: 'sea' } });
  });
  test('every look in: nothing left in the fog', () => {
    const all = STEPS.filter((s) => s.track === 'bay').map(stepKey);
    expect(harborScene(facts(looks(all, '2026-12-10', '2026-12-10:easy')))).toMatchObject({ next: null });
  });
  test('this game\'s moment awards (and the day\'s crab and nautilus), in scene order', () => {
    const cast = harborScene(facts({ sightings: {
      crab: [{ game: GAME, on: TODAY }],
      albatross: [{ game: '2026-12-02:easy', on: '2026-12-02' }, { game: GAME, on: TODAY }],
      nautilus: [{ game: `${TODAY}:hard`, on: TODAY }],
      starfish: [{ game: null, on: '2026-11-01' }],
    } }));
    expect(cast.awards).toEqual(['albatross', 'crab', 'nautilus']);
  });
  test('the crab and nautilus (about both games) show in both of that day\'s harbors; others only in their own', () => {
    const sightings = { crab: [{ game: `${TODAY}:hard`, on: TODAY }], albatross: [{ game: `${TODAY}:hard`, on: TODAY }] };
    expect(harborScene(facts({ sightings })).awards).toEqual(['crab']);
    expect(harborScene(facts({ sightings, game: '2026-12-18:easy' })).awards).toEqual([]);
  });
  test('the pair is morning with morning, noon with noon', () => {
    const sightings = { nautilus: [{ game: `${TODAY}:hard`, on: TODAY }] }; // earned by the morning pair
    expect(harborScene(facts({ sightings })).awards).toEqual(['nautilus']);                                            // morning Bay
    expect(harborScene(facts({ sightings, game: `${TODAY}:easy-noon`, mode: 'easy-noon' })).awards).toEqual([]);      // noon Bay
    const noon = { nautilus: [{ game: `${TODAY}:hard-noon`, on: TODAY }] }; // earned by the noon pair
    expect(harborScene(facts({ sightings: noon, game: `${TODAY}:easy-noon`, mode: 'easy-noon' })).awards).toEqual(['nautilus']);
    expect(harborScene(facts({ sightings: noon })).awards).toEqual([]);                                                // morning Bay
  });
});

describe('a loss', () => {
  test('the ghost ship, and no boats', () => {
    expect(harborScene(facts({ won: false, ...looks(bay(3), '2026-12-10', '2026-12-10:easy') })))
      .toEqual({ kind: 'loss', ghost: { kind: 'ghost', look: 'color' }, awards: [], diver: false });
  });
  test('the Open Sea ghost is the dark one', () => {
    expect(harborScene(facts({ won: false, mode: 'hard', game: `${TODAY}:hard` }))).toMatchObject({ ghost: { look: 'night' } });
  });
  test('an albatross spotted before the loss still flies', () => {
    expect(harborScene(facts({ won: false, sightings: { albatross: [{ game: GAME, on: TODAY }] } }))).toMatchObject({ awards: ['albatross'] });
  });
});

describe('the dolphins', () => {
  const day = (back: number) => addDays(TODAY, -back);
  const at = (streak: number, boatsBack: number[] = [], over: Partial<HarborFacts> = {}) => dolphinsToday({
    today: TODAY, streak, daysPlayed: 100, repairedToday: false,
    looksEarned: Object.fromEntries(boatsBack.map((b, i) => [`boat${i}:color`, day(b)])), ...over,
  });
  test('the streak months: the rescue dolphin on a repair day, no streak dolphins', () => {
    expect(at(10, [], { daysPlayed: 40, repairedToday: true })).toEqual({ kind: 'medic', count: 1 });
    expect(at(10, [], { daysPlayed: 40 })).toBeNull();
    expect(at(30, [], { daysPlayed: 60 })).toBeNull();
  });
  test('after them: 1, 2, 3 dolphins at 10, 20, 30 days in a row, then round again', () => {
    expect([10, 20, 30, 40, 50, 60, 70].map((n) => at(n)?.count)).toEqual([1, 2, 3, 1, 2, 3, 1]);
    expect(at(10)!.kind).toBe('dolphin');
    expect(at(9)).toBeNull();
    expect(at(11)).toBeNull();
  });
  test('a boat that day pushes them to the next day', () => {
    expect(at(20, [0])).toBeNull();
    expect(at(21, [1])).toEqual({ kind: 'dolphin', count: 2 });
    expect(at(22, [2, 1])).toEqual({ kind: 'dolphin', count: 2 });
    expect(at(22, [2])).toBeNull(); // they already came yesterday
  });
  test('in the harbor: today\'s games only', () => {
    const f = { streak: 20, daysPlayed: 100 };
    expect(harborScene(facts(f))).toMatchObject({ dolphins: { kind: 'dolphin', count: 2 } });
    expect(harborScene(facts({ ...f, game: '2026-12-01:easy' }))).toMatchObject({ dolphins: null });
  });
});

describe('the starfish and sand dollar on the sand', () => {
  const shore = (over: Partial<HarborFacts>) => shoreFor({ mode: 'easy', game: GAME, sightings: {}, logWins: 0, ...over });
  test('nothing before the first Harbor log win', () => {
    expect(shore({})).toBeNull();
  });
  test('a pale shadow for each Harbor log win so far, up to 4', () => {
    expect(shore({ logWins: 1 })).toEqual({ kind: 'starfish', show: 'shadows', count: 1 });
    expect(shore({ logWins: 4 })).toEqual({ kind: 'starfish', show: 'shadows', count: 4 });
    expect(shore({ mode: 'hard', logWins: 2 })).toEqual({ kind: 'sanddollar', show: 'shadows', count: 2 });
  });
  test('the day it comes: all five swim across', () => {
    expect(shore({ logWins: 5, sightings: { starfish: [{ game: GAME, on: TODAY }] } })).toEqual({ kind: 'starfish', show: 'parade', count: 5 });
  });
  test('after that: one on the sand for good', () => {
    expect(shore({ logWins: 9, sightings: { starfish: [{ game: '2026-12-01:easy', on: '2026-12-01' }] } }))
      .toEqual({ kind: 'starfish', show: 'resident', count: 1 });
  });
  test('the year\'s cup: the year-win moment for the game that won it, that day; resting on the sand after', () => {
    const won = { 'bay:1': { on: TODAY, by: GAME } };
    expect(harborScene(facts({ cups: won }))).toMatchObject({ cup: { metal: 'silver', won: TODAY, year: 1, moment: true } });
    const later = addDays(TODAY, 3);
    expect(harborScene(facts({ cups: won, today: later, game: `${later}:easy` }))).toMatchObject({ cup: { moment: false } });
    expect(harborScene(facts({ cups: won, mode: 'hard', game: `${TODAY}:hard` }))).toMatchObject({ cup: null }); // the Open Sea's own cup
    expect(harborScene(facts({ cups: { ...won, 'bay:2': { on: later, by: '' } }, today: later, game: `${later}:easy` }))).toMatchObject({ cup: { year: 2, won: later } });
  });
});

describe("Training's visitors", () => {
  const sea = (over: Partial<HarborFacts> = {}) => facts({ game: `${TODAY}:hard`, mode: 'hard', answer: [0, 1, 2, 3, 4], ...over });
  test('the diver comes to an Open Sea game that can be reviewed, won or lost; never to the Bay', () => {
    expect(harborScene(sea({ review: { knuth: null, treasure: [] } }))).toMatchObject({ diver: true, orca: null });
    expect(harborScene(sea({ won: false, review: { knuth: 5, treasure: [] } }))).toMatchObject({ kind: 'loss', diver: true });
    expect(harborScene(facts())).toMatchObject({ diver: false });
  });
  test("the orca: as few steps (guesses and hints) as Knuth, or fewer; her note says how many", () => {
    expect(harborScene(sea({ guesses: 4, review: { knuth: 5, you: 4, treasure: ['pearl'] } }))).toMatchObject({ orca: { result: 'beat', you: 4, knuth: 5 }, treasure: ['pearl'] });
    expect(harborScene(sea({ guesses: 5, review: { knuth: 5, you: 5, treasure: [] } }))).toMatchObject({ orca: { result: 'tie' } });
    expect(harborScene(sea({ guesses: 4, review: { knuth: 5, you: 6, treasure: [] } }))).toMatchObject({ orca: null }); // 4 rows and 2 hints
    expect(harborScene(sea({ guesses: 6, review: { knuth: 5, treasure: [] } }))).toMatchObject({ orca: null }); // no steps given: rows
  });
});

