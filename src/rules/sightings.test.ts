import { describe, expect, test } from 'vitest';
import { ALL_SIGHTED, LADDERS, PRACTICE_LADDERS, crossoverIn, ladderOf, practiceScoreOf, practiceShelf, practiceSightingFor, sightingBucket, sightingFor, topScore, visitorDays, visitorFor } from './sightings';
import { CREATURE_NAMES } from './creatures';
import { PRACTICE_COLORS } from '../art/practiceColors';
import { MODES } from './game';

const ALL_PRACTICE = { easy: PRACTICE_LADDERS.easy.animals, hard: PRACTICE_LADDERS.hard.animals };

describe('sightings', () => {
  test('each score brings its animal; past the end brings the beyond animal', () => {
    expect(sightingFor(1, 'easy')).toBe('whale');
    expect(sightingFor(5, 'easy')).toBe('babyturtle');
    expect(sightingFor(6, 'easy')).toBe('dumbo');
    expect(sightingFor(9, 'easy')).toBe('dumbo');
    expect(sightingFor(10, 'hard')).toBe('seahorse');
    expect(sightingFor(13, 'hard')).toBe('anglerfish');
  });
  test('buckets stop at the beyond spot', () => {
    expect(sightingBucket(9, 'easy')).toBe(topScore('easy'));
    expect(sightingBucket(3, 'hard')).toBe(3);
  });
  test('a win on the last row has its own animal in each game', () => {
    expect(LADDERS.easy.animals.length).toBe(MODES.easy.maxGuesses);
    expect(LADDERS.hard.animals.length).toBe(MODES.hard.maxGuesses);
  });
  test('the ladder lists every spot once, beyond last', () => {
    const l = ladderOf('easy');
    expect(l.map((s) => s.score)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(l[5]).toMatchObject({ kind: 'dumbo', orMore: true });
  });
  test('visitors go by the puzzle\'s weekday', () => {
    expect(visitorFor('2026-12-27')).toBe('seal');       // Sunday
    expect(visitorFor('2026-12-26')).toBe('whaleshark'); // Saturday
    expect(visitorFor('2026-12-21')).toBe('puffer');     // Monday
    expect(visitorFor('2026-12-23')).toBe('humpback');   // Wednesday
  });
  test('visitors in words', () => {
    expect(visitorDays('sunfish')).toBe('Tuesdays and Fridays');
    expect(visitorDays('seal')).toBe('Sundays');
    expect(visitorDays('humpback')).toBe('Wednesdays');
  });
  test('every animal used has a name (and so a drawing: the names and drawings share one type)', () => {
    for (const k of ALL_SIGHTED) expect(CREATURE_NAMES[k]).toBeTruthy();
  });
  test('practice: its animals follow its marks, and its ladders run on to a sea urchin', () => {
    const bay = (n: number) => practiceSightingFor(n, { perSpot: true });
    const sea = (n: number) => practiceSightingFor(n, { perSpot: false });
    expect([1, 5].map(bay)).toEqual(['whale', 'babyturtle']); // the Bay's own first
    expect([6, 7, 8, 9, 10, 14].map(bay)).toEqual(['jellyfish', 'turtle', 'anglerfish', 'dumbo', 'urchin', 'urchin']);
    expect([10].map(sea)).toEqual(['seahorse']); // the Open Sea's own first
    expect([11, 12, 13, 14, 15, 20].map(sea)).toEqual(['octopus', 'babyturtle', 'dumbo', 'anglerfish', 'coralurchin', 'coralurchin']);
  });
  test('practice\'s crossover animals are the other harbor\'s, and each has colors of its own', () => {
    const crossovers = (base: 'easy' | 'hard') => ALL_PRACTICE[base].filter((k) => crossoverIn(base, k));
    expect(crossovers('easy')).toEqual(['jellyfish', 'turtle', 'anglerfish']);
    expect(crossovers('hard')).toEqual(['octopus', 'babyturtle', 'dumbo']);
    for (const base of ['easy', 'hard'] as const) for (const k of crossovers(base)) expect(PRACTICE_COLORS[base][k]).toBeTruthy();
  });
});

describe('the practice chest shelf', () => {
  test("each harbor's practice animals, in score order, with the score that brings each", () => {
    expect(practiceShelf('hard')).toHaveLength(15);
    expect(practiceShelf('easy').at(-1)).toBe('urchin');
    expect(practiceScoreOf('hard', 'sailfish')).toBe(6);
    expect(practiceScoreOf('hard', 'coralurchin')).toBe(null);
  });
});
