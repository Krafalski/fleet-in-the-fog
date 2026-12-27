import { describe, expect, test } from 'vitest';
import { STEPS, WINS_PER_BOAT, WINS_PER_BOAT_YEAR_2, YEAR_BOAT, gapOf, isStreakStep, stepHow } from './badges';

// After the streak months, each look comes a set number of daily wins after the one before (18 in year
// two, so the second galleon lands at 720).
const yearOneLater = STEPS.find((s) => s.year === 1 && !isStreakStep(s) && s.kind !== YEAR_BOAT)!;
const yearTwo = STEPS.find((s) => s.year === 2 && s.need > 1)!;

describe("the gap between boats (gapOf)", () => {
  test('30 wins in year one, 18 in year two', () => {
    expect(WINS_PER_BOAT).toBe(30);
    expect(WINS_PER_BOAT_YEAR_2).toBe(18);
    expect(gapOf(yearOneLater)).toBe(30);
    expect(gapOf(yearTwo)).toBe(18);
  });
  test('the boat cards say so', () => {
    expect(stepHow(yearOneLater)).toBe('30 wins after the last boat');
    expect(stepHow(yearTwo)).toBe('18 wins after the last boat');
  });
});
