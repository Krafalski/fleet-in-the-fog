import { describe, expect, test } from 'vitest';
import { harborStory } from './harborStory';
import type { HarborCast } from '../../rules/harbor';

const win = (over: Partial<Extract<HarborCast, { kind: 'win' }>> = {}): HarborCast => ({
  kind: 'win', harbor: 'easy', fleet: [0, 1, 2, 3], animal: 'seal', sighted: 1, awards: [], pier: { kind: 'canoe', look: 'color' }, cup: null,
  arriving: true, next: { kind: 'raft', look: 'color' }, nextBuoy: { toGo: 7, counts: 'days' }, score: 3, day: '2026-12-19', dolphins: null, shore: null, visitor: null,
  orca: null, diver: false, treasure: [], ...over,
});

describe('the harbor in words', () => {
  test('a win', () => {
    expect(harborStory(win({ awards: ['albatross'] }))).toBe(
      "Today's fleet heads home on the horizon. Your Canoe sails into the harbor. A seal bops his ball up to the lighthouse. The Raft waits in the fog. An albatross flies overhead.");
  });
  test('a docked boat, seahorses, dolphins', () => {
    const line = harborStory(win({ arriving: false, animal: 'seahorse', sighted: 3, dolphins: { kind: 'dolphin', count: 2 } }));
    expect(line).toContain('Your Canoe is at the pier.');
    expect(line).toContain('3 seahorses drift by.');
    expect(line).toContain('2 dolphins swim by.');
  });
  test('a loss', () => {
    expect(harborStory({ kind: 'loss', ghost: { kind: 'ghost', look: 'color' }, awards: [], diver: false })).toBe('The ghost ship haunts the empty harbor.');
  });
});
