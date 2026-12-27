import { describe, expect, test } from 'vitest';
import { canReview, helperName, HELPERS, reviewSteps, stepLabel } from './review';

describe('review', () => {
  test('only the Open Sea daily games can be reviewed', () => {
    expect(canReview('hard')).toBe(true);
    expect(canReview('hard-noon')).toBe(true);
    expect(canReview('easy')).toBe(false);
    expect(canReview('easy-noon')).toBe(false);
    expect(canReview('practice')).toBe(false);
  });
  test('the steps: summary, each row, same opener, our solutions', () => {
    expect(reviewSteps(3).map(stepLabel)).toEqual(['Summary', 'Row 1', 'Row 2', 'Row 3', 'Same opener', 'Our solutions']);
  });
  test('three helpers, each with a name', () => {
    expect(HELPERS.map((h) => h.id)).toEqual(['knuth', 'steady', 'explorer']);
    expect(helperName('knuth')).toBe('Knuth');
  });
});
