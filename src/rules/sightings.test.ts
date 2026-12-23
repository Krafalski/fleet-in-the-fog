import { describe, expect, test } from 'vitest';
import { ALL_SIGHTED, LADDERS, ladderOf, sightingBucket, sightingFor, topScore, visitorDays, visitorFor } from './sightings';
import { CREATURE_NAMES } from './creatures';
import { MODES } from './game';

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
});
