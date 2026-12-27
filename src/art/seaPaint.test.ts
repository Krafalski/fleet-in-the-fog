import { describe, expect, it } from 'vitest';
import { BAY_PAINT, SEA_PAINT, invertedColor, paintFor } from './seaPaint';
import { BADGES } from '../rules/badges';

describe('invertedColor', () => {
  it('turns white black and black white', () => {
    expect(invertedColor('#FFFFFF')).toBe('#000000');
    expect(invertedColor('#000000')).toBe('#FFFFFF');
  });
  it('turns the cream that went near-black into a very dark color', () => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(invertedColor('#F1E6CC').slice(i, i + 2), 16));
    expect(Math.max(r, g, b)).toBeLessThan(60);
  });
  it('accepts lowercase hex', () => {
    expect(invertedColor('#2e4a6b')).toBe(invertedColor('#2E4A6B'));
  });
});

describe('paintFor', () => {
  const map = { '#111111': '#AAAAAA', 'path#111111': '#BBBBBB' };
  const keep = (hex: string) => hex;
  it('prefers the tag-specific color', () => {
    expect(paintFor(map, 'path', '#111111', keep)).toBe('#BBBBBB');
    expect(paintFor(map, 'rect', '#111111', keep)).toBe('#AAAAAA');
  });
  it('falls back for colors the map does not name', () => {
    expect(paintFor(map, 'rect', '#222222', () => '#FALLBK')).toBe('#FALLBK');
  });
  it('matches whatever the case of the color', () => {
    expect(paintFor({ '#ABCDEF': '#123456' }, 'rect', '#abcdef', keep)).toBe('#123456');
  });
});

describe('paint maps', () => {
  const badgeKinds = new Set(BADGES.map((b) => b.kind as string));
  it('only paint fleet boats', () => {
    for (const kind of [...Object.keys(SEA_PAINT), ...Object.keys(BAY_PAINT)]) expect(badgeKinds.has(kind)).toBe(true);
  });
  it('use uppercase six-digit colors as keys, so lookups match', () => {
    for (const map of [...Object.values(SEA_PAINT), ...Object.values(BAY_PAINT)]) {
      for (const key of Object.keys(map ?? {})) expect(key).toMatch(/^([a-z]+)?#[0-9A-F]{6}$/);
    }
  });
});
