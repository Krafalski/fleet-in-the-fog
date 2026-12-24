import { describe, expect, test } from 'vitest';
import { albatrossFor, missesFor, playsFor, readStart } from './harborPlays';
import { score } from '../rules/game';

const FLEET = [0, 1, 2, 3];
describe('harbor plays: the rows a test board is filled with', () => {
  test('misses never win and never make an albatross, and no two are the same', () => {
    const m = missesFor([1, 1, 4, 2, 0], 6, 9);
    expect(m).toHaveLength(9);
    expect(new Set(m.map(String)).size).toBe(9);
    for (const row of m) { const f = score(row, [1, 1, 4, 2, 0]); expect(f.exact < 5 && !(f.exact === 0 && f.near === 5)).toBe(true); }
  });
  test('an albatross: every right ship, each in a wrong spot; none when one ship fills more than half', () => {
    expect(albatrossFor([4, 1, 1, 1])).toBeNull();
    const b = albatrossFor(FLEET)!;
    expect(score(b, FLEET)).toMatchObject({ exact: 0, near: 4 });
    expect(score(albatrossFor([1, 1, 2, 2])!, [1, 1, 2, 2])).toMatchObject({ exact: 0, near: 4 });
  });
  test('each play leaves its moment one tap away', () => {
    expect(playsFor('loss', FLEET, 6, 5)).toMatchObject({ logged: { length: 4 } });
    const walrus = playsFor('walrus', FLEET, 6, 5) as { logged: number[][]; ready: number[] };
    expect([walrus.logged.length, walrus.ready]).toEqual([4, FLEET]);
    expect((playsFor('lobster', FLEET, 6, 5) as { logged: number[][] }).logged).toEqual([]);
    expect((playsFor('albatross', FLEET, 6, 5) as { logged: number[][] }).logged).toHaveLength(1);
    expect(score((playsFor('no-match', FLEET, 6, 5) as { ready: number[] }).ready, FLEET)).toMatchObject({ exact: 0, near: 0 });
    expect(playsFor('albatross', [3, 1, 1, 1], 6, 5)).toEqual({ error: 'albatross' });
  });
  test('where the copy starts', () => {
    expect(readStart(null)).toEqual({ copy: true, seed: 0, label: '' });
    expect(readStart('fresh')).toMatchObject({ copy: false, seed: 0 });
    expect(readStart('seed-30')).toMatchObject({ copy: false, seed: 30 });
    expect(readStart('real+seed-10')).toMatchObject({ copy: true, seed: 10 });
    expect(readStart('real seed-10')).toMatchObject({ copy: true, seed: 10, label: 'real+seed-10' }); // + in an address
    expect([readStart('seed-0'), readStart('seed'), readStart('sometimes')]).toEqual([null, null, null]);
  });
});
