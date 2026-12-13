// The animal a day's game brought (used by Your fleet to light up today's sightings).
import { describe, expect, test } from 'vitest';
import { sightingOf } from './progress';
import { creatureForScore } from './creatures';
import type { DayResult } from '../model/player';

const result = (status: 'won' | 'lost', guesses: number, hints = 0): DayResult =>
  ({ dateKey: '2026-12-13', mode: 'easy', status, guesses, rounds: 1, hints, playedOn: '2026-12-13' });

describe("today's sighting", () => {
  test('a win brings the creature for its score (guesses plus hints)', () => {
    expect(sightingOf(result('won', 3, 1))).toBe(creatureForScore(4));
  });
  test('a loss, or no game, brings none', () => {
    expect(sightingOf(result('lost', 6))).toBe(undefined);
    expect(sightingOf(undefined)).toBe(undefined);
  });
});
