import { describe, expect, test } from 'vitest';
import { VISITORS, posterVisitor } from './posterBoat';
import { BADGES } from './badges';

describe("the Poster look's visiting boat", () => {
  test('every boat comes in all four looks, each once', () => {
    expect(VISITORS).toHaveLength(BADGES.length * 4);
    expect(new Set(VISITORS.map((v) => `${v.kind}:${v.look}`)).size).toBe(VISITORS.length);
  });
  test('the same all day, the next one the next day, and every one before any repeats', () => {
    expect(posterVisitor('2026-12-30')).toEqual(posterVisitor('2026-12-30'));
    const seen = new Set<string>();
    const start = Date.parse('2026-12-30T00:00:00Z');
    for (let d = 0; d < VISITORS.length; d++) {
      const v = posterVisitor(new Date(start + d * 86_400_000).toISOString().slice(0, 10));
      seen.add(`${v.kind}:${v.look}`);
    }
    expect(seen.size).toBe(VISITORS.length);
  });
});
