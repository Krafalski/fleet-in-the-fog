// A saved game or saved settings that don't pass their check are skipped, never used (code review, Dec 6).
import { describe, expect, test } from 'vitest';
(globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {}, clear: () => {}, key: () => null, length: 0 } as Storage;

import { makeApi } from './api';
import { memoryStore } from './store';
import { goodPrefs } from './prefs';
import { realLocalSave as REAL_LOCAL_SAVE } from '../model/fixtures/realLocalSave';

const DAY = '2026-12-06';

describe('a saved game is checked before it is used', () => {
  test('a good save comes back as it was', () => {
    const api = makeApi(memoryStore({ 'game:2026-12-06:hard': REAL_LOCAL_SAVE['fog:game:2026-12-06:hard'] }));
    const game = api.peekGame!(DAY, 'hard');
    expect(game.guesses.length).toBe(2);
    expect(api.problems()).toEqual([]);
  });
  test('a broken save gives a fresh board, and the Dev bar hears why', () => {
    const broken = JSON.stringify({ dateKey: DAY, mode: 'easy', guesses: 'oops', feedback: [], status: 'playing' });
    const api = makeApi(memoryStore({ 'game:2026-12-06:easy': broken }));
    const game = api.peekGame!(DAY, 'easy');
    expect(game.guesses).toEqual([]);
    expect(game.status).toBe('playing');
    expect(api.problems().join(' ').includes('guesses is not a list')).toBe(true);
  });
  test('a save for another mode is not used', () => {
    const api = makeApi(memoryStore({ 'game:2026-12-06:easy': REAL_LOCAL_SAVE['fog:game:2026-12-06:hard'] }));
    expect(api.peekGame!(DAY, 'easy').mode).toBe('easy');
    expect(api.problems().length).toBeGreaterThan(0);
  });
});

describe('saved settings are checked one by one', () => {
  test('good settings are kept', () => {
    expect(goodPrefs({ carry: false, look: 'dark' })).toEqual({ carry: false, look: 'dark' });
  });
  test('every harbor light is kept, Storm too (it used to fall back to Auto on a refresh)', () => {
    for (const look of ['light', 'dark', 'storm', 'auto']) expect(goodPrefs({ look })).toEqual({ look });
  });
  test('a bad setting falls back to its default, and the others stay', () => {
    expect(goodPrefs({ carry: 'yes', look: 'dark', winsSeen: -3 })).toEqual({ look: 'dark' });
  });
  test('unknown names and things that are not settings are ignored', () => {
    expect(goodPrefs({ hacked: true })).toEqual({});
    expect(goodPrefs([1, 2])).toEqual({});
    expect(goodPrefs(null)).toEqual({});
  });
});
