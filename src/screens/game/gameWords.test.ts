import { describe, expect, test } from 'vitest';
import { gameHeading } from './gameWords';
import { newGame } from '../../rules/reducer';

describe('the game heading screen readers hear', () => {
  test('practice names its own setup', () => {
    expect(gameHeading(newGame('practice-1', 'practice', [], { perSpot: false, slots: 6 }), '2027-01-04')).toBe('Practice fleet, 6 spots, totals only');
    expect(gameHeading(newGame('practice-1', 'practice', [], { perSpot: true, slots: 8 }), '2027-01-04')).toBe('Practice fleet, 8 spots, marks under each ship');
  });
  test("today's daily game, and a past day's", () => {
    expect(gameHeading(newGame('2027-01-04', 'hard'), '2027-01-04')).toBe("Today's fleet, Open Sea");
    expect(gameHeading(newGame('2027-01-02', 'easy'), '2027-01-04')).toBe('Bay fleet, Jan 2, 2027');
  });
});
