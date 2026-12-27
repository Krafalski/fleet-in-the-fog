import { describe, expect, test } from 'vitest';

// a pretend localStorage, so the chest can be saved in Node
const storage = new Map<string, string>();
(globalThis as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem'> }).localStorage = {
  getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => { storage.set(k, v); },
};

import { chestCounts, keepTreasures, loadChest } from './chest';

describe('the treasure chest', () => {
  test("a game's treasures are kept once, however often it's reviewed", () => {
    keepTreasures('2026-12-26:hard', ['pearl', 'glass']);
    keepTreasures('2026-12-27:hard', ['coral']);
    keepTreasures('2026-12-27:hard', ['pearl']); // reviewed again: no change
    expect(chestCounts(loadChest())).toEqual({ pearl: 1, coral: 1, conch: 0, glass: 1 });
  });
  test('a broken save opens as an empty chest', () => {
    storage.set([...storage.keys()][0], '{"not a day": ["pearl"]}');
    expect(loadChest()).toEqual({});
  });
});
