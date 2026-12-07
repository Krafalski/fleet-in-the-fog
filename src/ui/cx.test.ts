import { describe, expect, test } from 'vitest';
import { cx } from './cx';
describe('cx', () => {
  test('joins the parts that are on', () => { expect(cx('a', false, 'b', null, undefined, 0, 'c')).toBe('a b c'); });
  test('nothing on: no class at all', () => { expect(cx(false, null)).toBe(undefined); });
});
