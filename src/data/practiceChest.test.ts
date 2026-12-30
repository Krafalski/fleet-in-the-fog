import { describe, expect, test } from 'vitest';

// a pretend localStorage, so the chest can be saved in Node
const storage = new Map<string, string>();
(globalThis as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem'> }).localStorage = {
  getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => { storage.set(k, v); },
};

import { keepPracticeFind, loadPracticeChest } from './practiceChest';

describe('the practice chest', () => {
  test('keeps each animal once, with the first win that brought it; each harbor apart', () => {
    keepPracticeFind('hard', 'sailfish', 6, '2026-12-27');
    keepPracticeFind('hard', 'sailfish', 6, '2026-12-29'); // found again: no change
    keepPracticeFind('easy', 'whale', 1, '2026-12-28');
    keepPracticeFind('hard', 'whale', 1, '2026-12-29');
    expect(loadPracticeChest()).toEqual({
      'hard:sailfish': { score: 6, on: '2026-12-27' }, 'easy:whale': { score: 1, on: '2026-12-28' }, 'hard:whale': { score: 1, on: '2026-12-29' },
    });
  });
  test('a broken save opens as an empty chest', () => {
    storage.set([...storage.keys()][0], '{"hard:kraken": { "score": 2, "on": "2026-12-29" }}');
    expect(loadPracticeChest()).toEqual({});
  });
});
