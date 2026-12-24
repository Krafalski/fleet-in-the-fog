import { describe, expect, test } from 'vitest';
import { STEPS, computeStreak, longestStreak, stepHow, stepKey, stepNeeds, stepToGo, stepsDue, type Ladder } from './badges';
import type { Wins } from '../model/fleet';
import { addDays, formatDate, weekStart, weekdayName } from './dates';

describe('dates', () => {
  test('addDays crosses months and years', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });
  test('weekStart is the Monday of that week', () => {
    expect(weekStart('2026-11-15')).toBe('2026-11-09'); // a Sunday
    expect(weekStart('2026-11-09')).toBe('2026-11-09'); // a Monday
    expect(weekStart('2026-11-11')).toBe('2026-11-09');
  });
  test('names and formats', () => {
    expect(weekdayName('2026-11-15')).toBe('Sun');
    expect(formatDate('2026-11-15')).toBe('Nov 15, 2026');
    expect(formatDate('2026-11-15', false)).toBe('Nov 15');
  });
});

describe('streaks', () => {
  test('counts back from today', () => {
    expect(computeStreak(new Set(['2026-11-13', '2026-11-14', '2026-11-15']), '2026-11-15')).toBe(3);
  });
  test('still counts if today is not played yet', () => {
    expect(computeStreak(new Set(['2026-11-13', '2026-11-14']), '2026-11-15')).toBe(2);
  });
  test('a missed day breaks it', () => {
    expect(computeStreak(new Set(['2026-11-12', '2026-11-14', '2026-11-15']), '2026-11-15')).toBe(2);
    expect(computeStreak(new Set(['2026-11-12']), '2026-11-15')).toBe(0);
  });
});

describe('the best streak', () => {
  const d = (...n: number[]) => new Set(n.map((x) => `2026-11-${String(x).padStart(2, '0')}`));
  test('the longest run of solved days', () => {
    expect(longestStreak(d(1, 2, 3, 4, 5, 8, 9, 10))).toBe(5);
    expect(longestStreak(d())).toBe(0);
  });
  test('repaired days join two runs but do not add', () => {
    expect(longestStreak(d(1, 2, 3, 4, 5, 8, 9, 10), d(6, 7))).toBe(8);
  });
});

describe('the boat ladder (docs/REWARDS-PLAN.md)', () => {
  const step = (kind: string, look: string) => STEPS.find((st) => st.kind === kind && st.look === look)!;
  const ladder = (o: Partial<Ladder>): Ladder => ({ wins: { bay: 0, sea: 0 }, streak: 0, daysPlayed: 0, earned: {}, base: { bay: 0, sea: 0 }, ...o });
  test('20 boats in four looks each', () => {
    expect(STEPS.length).toBe(80);
  });
  test('the streak months: the streak matches the wins, and the Open Sea runs a day behind', () => {
    const l = ladder({ wins: { bay: 7, sea: 7 }, streak: 7, daysPlayed: 7 });
    expect(stepToGo(step('canoe', 'color'), l)).toEqual({ wins: 0, days: 0 });
    expect(stepToGo(step('canoe', 'sea'), l)).toEqual({ wins: 1, days: 1 });
    expect(stepToGo(step('houseboat', 'color'), ladder({ wins: { bay: 40, sea: 0 }, streak: 12, daysPlayed: 40 }))).toEqual({ wins: 0, days: 18 });
  });
  test('the Paper boat is the first win, in either game, any time', () => {
    expect(stepNeeds(step('paper', 'sea'), ladder({ daysPlayed: 300 }))).toEqual({ wins: 1, days: 0 });
  });
  test('after the streak months: 30 wins after the newest look, no streak, and later looks 30 apart', () => {
    const l = ladder({ wins: { bay: 70, sea: 0 }, streak: 2, daysPlayed: 80, base: { bay: 45, sea: 0 },
      earned: Object.fromEntries(STEPS.filter((s) => s.track === 'bay' && s.need <= 45).map((s) => [stepKey(s), true])) });
    expect(stepNeeds(step('ferry', 'color'), l)).toEqual({ wins: 75, days: 0 });
    expect(stepNeeds(step('lightship', 'color'), l)).toEqual({ wins: 105, days: 0 });
    expect(stepToGo(step('ferry', 'color'), l)).toEqual({ wins: 5, days: 0 });
  });
  test('words: how each look is earned', () => {
    expect(stepHow(step('paper', 'color'))).toBe('First win');
    expect(stepHow(step('canoe', 'color'))).toBe('7 days in a row');
    expect(stepHow(step('canoe', 'sea'))).toBe('8 days in a row');
    expect(stepHow(step('catamaran', 'color'))).toBe('45 wins, 30 days in a row');
    expect(stepHow(step('ferry', 'sea'))).toBe('30 wins after the last boat');
    expect(stepHow(step('galleon', 'color'))).toBe('A full year: 360 wins');
    expect(stepHow(step('galleon', 'sea'))).toBe('A full year: 361 wins');
  });

  // A player, day by day: which looks arrive on which day of play (stepsDue, as the save code does).
  function play(days: number, games: ('bay' | 'sea')[], missed: (day: number) => boolean = () => false) {
    const wins: Wins = { bay: 0, sea: 0 };
    const base: Wins = { bay: 0, sea: 0 };
    const earned: Record<string, number> = {};
    let streak = 0, daysPlayed = 0;
    for (let day = 1; day <= days; day++) {
      if (missed(day)) { streak = 0; continue; }
      daysPlayed++; streak++;
      for (const g of games) wins[g]++;
      for (const st of stepsDue({ wins: { ...wins }, streak, daysPlayed, earned, base })) { earned[stepKey(st)] = day; base[st.track] = wins[st.track]; }
    }
    return earned;
  }
  test('a year and more of the Bay every day: streak boats to day 45, a boat every 30 days, the galleon on day 360', () => {
    const got = play(420, ['bay']);
    const bay = (kind: string) => got[`${kind}:color`];
    expect([bay('paper'), bay('kayak'), bay('rowboat'), bay('canoe'), bay('raft'), bay('gondola'), bay('outrigger'), bay('houseboat'), bay('catamaran')])
      .toEqual([1, 2, 3, 7, 10, 14, 21, 30, 45]);
    expect([bay('ferry'), bay('lightship'), bay('liner'), bay('galleon')]).toEqual([75, 105, 345, 360]);
    expect(got['paper:gold']).toBe(378); // year two: every 18 wins (Dec 24)
  });
  test('year two every day: a look every 18 days, the second galleon on day 720', () => {
    const got = play(730, ['bay']);
    expect([got['paper:gold'], got['kayak:gold'], got['galleon:gold']]).toEqual([378, 396, 720]);
  });
  test('both games every day: the Open Sea a day behind, never the same boat on the same day', () => {
    const got = play(120, ['bay', 'sea']);
    for (const kind of ['kayak', 'rowboat', 'canoe', 'raft', 'gondola', 'outrigger', 'houseboat', 'catamaran', 'ferry']) {
      expect(got[`${kind}:sea`] - got[`${kind}:color`]).toBe(1);
    }
    expect(got['paper:sea']).toBe(got['paper:color']); // both on the first win
  });
  test('the Golden galleon: a full year for an every-day player, and never closer than 15 wins after the Liner', () => {
    expect(play(400, ['bay', 'sea'])['galleon:sea']).toBe(361);
    const late = play(500, ['bay'], (d) => d > 100 && d <= 160); // 60 days off: everything later
    expect(late['galleon:color'] - late['liner:color'] >= 15).toBe(true);
  });
  test('the old flaw, fixed: after the streak months, breaks never bunch boats (always 30+ days apart in a game)', () => {
    // Breaks of 3, 10 and 40 days along the way; with the old rules, rebuilding the streak brought boats days apart.
    const got = play(500, ['bay'], (d) => (d >= 70 && d < 73) || (d >= 150 && d < 160) || (d >= 260 && d < 300));
    const after = Object.entries(got).filter(([k, d]) => k.endsWith(':color') && !k.startsWith('galleon:') && d > 60).map(([, d]) => d).sort((a, b) => a - b);
    expect(after.length > 5).toBe(true);
    for (let i = 1; i < after.length; i++) expect(after[i] - after[i - 1] >= 30).toBe(true);
  });
  test('in the streak months a broken streak holds boats back (traditional)', () => {
    const got = play(25, ['bay'], (d) => d === 5);
    expect(got['canoe:color']).toBe(12); // days 6 to 12: 7 in a row
  });
});
