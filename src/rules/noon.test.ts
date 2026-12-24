// The noon boards (docs/TWO-BOARDS-PLAN.md): a second board of each game at noon. The streak and the boats count
// days, so a second board is another chance, not more loot.
import { describe, expect, test } from 'vitest';
import { baseOf, currentNoonDay, dateKeyFor, isCurrentBoard, noonOpen, otherGameOf, playedOnFor, puzzleForDate } from './game';
import { solvedDays, winsOf } from './progress';
import { trackFor } from './badges';
import type { DayResult } from '../model/player';
import type { DailyMode } from '../model/ids';

const won = (dateKey: string, mode: DailyMode): DayResult =>
  ({ dateKey, mode, status: 'won', guesses: 3, rounds: 1, hints: 0, playedOn: dateKey });
const results = (list: DayResult[]) => Object.fromEntries(list.map((r) => [`${r.dateKey}:${r.mode}`, r]));

describe('the noon boards', () => {
  test('each is its own fleet, the same game', () => {
    expect(puzzleForDate('2026-12-19', 'easy-noon').code).not.toEqual(puzzleForDate('2026-12-19', 'easy').code);
    expect(puzzleForDate('2026-12-19', 'hard-noon').code).toHaveLength(5);
    expect(baseOf('hard-noon')).toBe('hard');
    expect(trackFor('easy-noon')).toBe('bay');
    expect(otherGameOf('easy-noon')).toBe('hard-noon');
    expect(otherGameOf('hard')).toBe('easy');
  });
  test('a noon win keeps the streak: the day counts', () => {
    expect([...solvedDays(results([won('2026-12-18', 'easy'), won('2026-12-19', 'easy-noon')]))]).toEqual(['2026-12-18', '2026-12-19']);
  });
  test('the boats count days won, not boards won', () => {
    const both = results([won('2026-12-19', 'easy'), won('2026-12-19', 'easy-noon'), won('2026-12-19', 'hard-noon')]);
    expect(winsOf(both)).toEqual({ bay: 1, sea: 1 });
  });
  test('the noon board opens at noon (New York time); past days are always open', () => {
    // 11:30 and 12:30 in New York on Dec 19 (UTC-5)
    const morning = new Date('2026-12-19T16:30:00Z'), afternoon = new Date('2026-12-19T17:30:00Z');
    expect(dateKeyFor(morning)).toBe('2026-12-19');
    expect(noonOpen('2026-12-19', morning)).toBe(false);
    expect(noonOpen('2026-12-19', afternoon)).toBe(true);
    expect(noonOpen('2026-12-18', morning)).toBe(true);
  });
  test('a noon board lasts 24 hours: until today\'s opens, yesterday\'s is current and counts as played on its day', () => {
    const morning = new Date('2026-12-25T14:00:00Z'), afternoon = new Date('2026-12-25T18:00:00Z'); // 9:00, 13:00 NY
    expect(currentNoonDay('2026-12-25', morning)).toBe('2026-12-24');
    expect(currentNoonDay('2026-12-25', afternoon)).toBe('2026-12-25');
    expect(isCurrentBoard('2026-12-24', 'easy-noon', '2026-12-25', morning)).toBe(true);
    expect(isCurrentBoard('2026-12-24', 'easy', '2026-12-25', morning)).toBe(false); // the morning board is a day long
    expect(playedOnFor('2026-12-24', 'hard-noon', '2026-12-25', morning)).toBe('2026-12-24'); // saves the 24th's streak
    expect(playedOnFor('2026-12-24', 'hard-noon', '2026-12-25', afternoon)).toBe('2026-12-25'); // a past day by then
  });
});
