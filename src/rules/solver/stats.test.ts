import { describe, expect, test } from 'vitest';
import { score } from '../game';
import { allFleets, fleetsLeft, type Clue } from './fleets';
import { nextGuess } from './helpers';
import { rowField, rowScore } from './stats';

const ALL = allFleets(5);
const FLEET = [3, 1, 4, 1, 5];
const clue = (guess: number[]): Clue => ({ kind: 'row', guess, feedback: score(guess, FLEET) });

describe("a row's numbers", () => {
  test('row 1: the pilot ranks its own opener first; five of one ship is the worst guess', () => {
    const field = rowField('knuth', [], 5, '2026-12-27');
    expect(field.before).toBe(7776);
    expect(field.top[0].worst).toBe(1303);
    expect(rowScore([0, 0, 0, 0, 0], ALL, field, FLEET).skill).toBe(0);
    expect(rowScore(field.top[0].guess, ALL, field, FLEET).skill > 90).toBe(true);
  });
  test('with one fleet left, playing it is the best row and any other row the worst', () => {
    const clues = [[0, 0, 1, 2, 3], [3, 1, 4, 1, 0], [3, 1, 4, 2, 5], [3, 1, 4, 1, 2]].map(clue);
    const left = fleetsLeft(clues, ALL);
    expect(left).toHaveLength(1);
    const field = rowField('knuth', clues, 5, '2026-12-27');
    expect(rowScore(FLEET, left, field, FLEET).skill).toBe(99);
    expect(rowScore([3, 1, 4, 1, 2], left, field, FLEET).skill).toBe(0);
  });
  test("after a row, the helper's top pick is the guess it plays", () => {
    const clues = [clue([0, 0, 1, 2, 3])];
    const field = rowField('knuth', clues, 5, '2026-12-27');
    expect(field.top[0].guess).toEqual(nextGuess('knuth', clues, 5, '2026-12-27'));
    expect(field.top).toHaveLength(3);
  });
  test('luck: leaving fewer fleets than usual is lucky, more is unlucky; fleets left and the chance it was the fleet', () => {
    const before = fleetsLeft([clue([0, 0, 1, 2, 3])], ALL);
    const field = rowField('knuth', [clue([0, 0, 1, 2, 3])], 5, '2026-12-27');
    const lucky = rowScore(FLEET, before, field, FLEET); // the fleet itself: only 1 left
    expect(lucky.left).toBe(1);
    expect(lucky.luck > 90).toBe(true);
    expect(lucky.chance).toBe(1 / before.length);
    expect(Math.abs(lucky.bits - Math.log2(before.length)) < 1e-9).toBe(true);
    const miss = rowScore([0, 0, 0, 0, 0], before, field, FLEET);
    expect(miss.chance).toBe(0);
  });
});
