import { describe, expect, test } from 'vitest';
import { leftWords } from './mentorWords';

describe("Mentor's words", () => {
  test('small averages keep a decimal, big ones are whole and grouped', () => {
    expect(leftWords(3.14, 4)).toBe('leaves about 3.1, 4 at worst');
    expect(leftWords(2, 2)).toBe('leaves about 2, 2 at worst');
    expect(leftWords(1234.6, 2000)).toBe('leaves about 1,235, 2,000 at worst');
  });
});
