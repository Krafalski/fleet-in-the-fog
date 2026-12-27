import { describe, expect, test } from 'vitest';
import { CUP_METAL, CUP_WINS, cupKey, cupOf } from './cups';
import { cupFor } from './harbor';

const DAY = '2027-12-24';
const BAY_GAME = `${DAY}:easy`;

describe("the year's cups", () => {
  test('one cup a game: silver in the Bay, gold on the Open Sea, at one year and two', () => {
    expect(CUP_METAL).toEqual({ bay: 'silver', sea: 'gold' });
    expect(CUP_WINS).toEqual({ 1: 365, 2: 730 });
    expect(cupKey('bay', 1)).toBe('bay:1');
  });

  test("cupOf: none yet, the first year's, then the second year's (the newest wins)", () => {
    expect(cupOf({}, 'bay')).toBeNull();
    const one = { 'bay:1': { on: DAY, by: BAY_GAME } };
    expect(cupOf(one, 'bay')).toEqual({ on: DAY, by: BAY_GAME, year: 1 });
    expect(cupOf(one, 'sea')).toBeNull(); // the other game's cup is its own
    const two = { ...one, 'bay:2': { on: '2028-12-23', by: '2028-12-23:easy' } };
    expect(cupOf(two, 'bay')?.year).toBe(2);
  });
});

describe("the harbor's cup (cupFor)", () => {
  const cups = { 'bay:1': { on: DAY, by: BAY_GAME } };
  const facts = (game: string, today: string, mode: 'easy' | 'hard' | 'easy-noon' = 'easy') => ({ game, today, mode, cups });

  test('the game that won it, that day: the year-win moment', () => {
    expect(cupFor(facts(BAY_GAME, DAY))).toEqual({ metal: 'silver', won: DAY, year: 1, moment: true });
  });
  test("the same day's other Bay board: the cup rests on the sand, no moment", () => {
    expect(cupFor(facts(`${DAY}:easy-noon`, DAY, 'easy-noon'))?.moment).toBe(false);
  });
  test('the next day, even for the game that won it: resting', () => {
    expect(cupFor(facts(BAY_GAME, '2027-12-25'))?.moment).toBe(false);
  });
  test("the Open Sea's harbor has no cup until the Open Sea wins its own", () => {
    expect(cupFor(facts(`${DAY}:hard`, DAY, 'hard'))).toBeNull();
  });
  test('caught up later (no game won it): resting, never a moment', () => {
    expect(cupFor({ game: BAY_GAME, today: DAY, mode: 'easy', cups: { 'bay:1': { on: DAY, by: '' } } })?.moment).toBe(false);
  });
});
