import { describe, expect, test } from 'vitest';
import { leftWords, markWhy } from './mentorWords';

describe("Mentor's words", () => {
  test('small averages keep a decimal, big ones are whole and grouped', () => {
    expect(leftWords(3.14, 4)).toBe('leaves about 3.1, 4 at worst');
    expect(leftWords(2, 2)).toBe('leaves about 2, 2 at worst');
    expect(leftWords(1234.6, 2000)).toBe('leaves about 1,235, 2,000 at worst');
  });
  test('why a ship has its mark, with the count when it shows', () => {
    expect(markWhy('Purple junk', 'elsewhere', '1')).toBe('Purple junk: in the fleet, but not in this spot. It goes somewhere else. The fleet has 1.');
    expect(markWhy('Red mailboat', 'sure', '?')).toBe("Red mailboat: in the fleet, and it could be in this spot. How many the fleet has isn't known yet.");
    expect(markWhy('Green schooner', 'out', null)).toBe('Green schooner: not in the fleet.');
    expect(markWhy('Yellow fisher', 'out', null, true)).toBe('Yellow fisher: every one of this kind in the fleet is already found in other spots.');
    expect(markWhy('Blue tug', null, null)).toBe('Blue tug: nothing was known about this ship yet.');
  });
});
