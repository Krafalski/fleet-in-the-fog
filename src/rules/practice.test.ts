// Practice's sizes (rules/practice.ts, docs/PRACTICE-SPOTS-PLAN.md).
import { describe, expect, test } from 'vitest';
import { PRACTICE_PRESETS, practiceGuesses, presetOf, spotsFor, withMarks, mentorWin } from './practice';
import { MODES } from './game';

describe('practice sizes', () => {
  test('the presets are the daily games\' own sizes', () => {
    expect(PRACTICE_PRESETS.easy).toEqual({ perSpot: MODES.easy.perSpot, slots: MODES.easy.slots });
    expect(PRACTICE_PRESETS.hard).toEqual({ perSpot: MODES.hard.perSpot, slots: MODES.hard.slots });
  });
  test('spots: 4 to 8 with each ship, 4 to 6 with totals', () => {
    expect(spotsFor(true)).toEqual([4, 5, 6, 7, 8]);
    expect(spotsFor(false)).toEqual([4, 5, 6]);
  });
  test('guesses: each ship 6 at 4 and one more a spot; totals two a spot', () => {
    expect([4, 5, 6, 7, 8].map((slots) => practiceGuesses({ perSpot: true, slots }))).toEqual([5, 6, 7, 8, 8]);
    expect([4, 5, 6].map((slots) => practiceGuesses({ perSpot: false, slots }))).toEqual([8, 10, 12]);
  });
  test('a preset lights up only when the picker matches it', () => {
    expect(presetOf({ perSpot: true, slots: 4 })).toBe('easy');
    expect(presetOf({ perSpot: false, slots: 5 })).toBe('hard');
    expect(presetOf({ perSpot: true, slots: 5 })).toBe(null);
    expect(presetOf({ perSpot: false, slots: 6 })).toBe(null);
  });
  test('switching to totals keeps the spots if it can, or else the most it offers', () => {
    expect(withMarks({ perSpot: true, slots: 5 }, false)).toEqual({ perSpot: false, slots: 5 });
    expect(withMarks({ perSpot: true, slots: 8 }, false)).toEqual({ perSpot: false, slots: 6 });
    expect(withMarks({ perSpot: false, slots: 6 }, true)).toEqual({ perSpot: true, slots: 6 });
  });
});

describe("Mentor's win line", () => {
  test('changes with the guess count and is never empty', () => {
    expect(mentorWin(4)).not.toBe(mentorWin(5));
    for (let n = 1; n <= 20; n++) expect(mentorWin(n).length).toBeGreaterThan(0);
  });
});
