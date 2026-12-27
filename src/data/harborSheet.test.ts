import { beforeEach, describe, expect, test } from 'vitest';
import { rememberSheet, sheetFor } from './harborSheet';

// A pretend localStorage (tests run without a browser).
const kept = new Map<string, string>();
(globalThis as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem' | 'clear'> }).localStorage = {
  getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, String(v)); }, clear: () => kept.clear(),
};

describe('the harbor sheet: rolls up once per game', () => {
  beforeEach(() => localStorage.clear());
  test('switching to another game\'s harbor and back keeps where each was left', () => {
    expect(sheetFor('2026-12-24:easy')).toBe(null);
    rememberSheet('2026-12-24:easy', false);
    rememberSheet('2026-12-24:hard', true);
    expect([sheetFor('2026-12-24:easy'), sheetFor('2026-12-24:hard')]).toEqual([false, true]);
  });
  test('an older save (one entry) still reads, and the list stays short', () => {
    localStorage.setItem('fog:harbor-sheet', JSON.stringify({ game: 'a', up: true }));
    expect(sheetFor('a')).toBe(true);
    for (let i = 0; i < 12; i++) rememberSheet(`g${i}`, true);
    expect(JSON.parse(localStorage.getItem('fog:harbor-sheet')!)).toHaveLength(8);
  });
});
