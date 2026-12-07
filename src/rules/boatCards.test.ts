import { describe, expect, test } from 'vitest';
import { nextBoatCard, stepLabel } from './boatCards';
import { STEPS, stepKey } from './badges';

const earned = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, '2026-12-01']));

describe('the boat card when nothing new came today', () => {
  test('a new player: the paper boat is next, one Bay win away', () => {
    expect(nextBoatCard('bay', {}, { bay: 0, sea: 0 }, 0)).toEqual({ kind: 'paper', title: 'Next Bay boat: Paper boat', line: '1 more Bay win · 1 more day in a row' });
  });
  test('plural wins and days', () => {
    const card = nextBoatCard('bay', earned(['paper:color', 'kayak:color', 'rowboat:color']), { bay: 3, sea: 0 }, 1)!;
    expect(card.title).toBe('Next Bay boat: Canoe');
    expect(card.line).toBe('4 more Bay wins · 6 more days in a row');
  });
  test('the Open Sea track names its own wins', () => {
    expect(nextBoatCard('sea', {}, { bay: 9, sea: 0 }, 5)!.line).toBe('1 more Open Sea win');
  });
  test('the streak not loaded yet: "Almost there"', () => {
    expect(nextBoatCard('bay', {}, { bay: 0, sea: 0 }, null)!.line).toBe('Almost there');
  });
  test('year 2 looks name their colors', () => {
    const year1 = STEPS.filter((s) => s.track === 'bay' && s.year === 1).map(stepKey);
    expect(nextBoatCard('bay', earned(year1), { bay: 360, sea: 0 }, 30)!.title).toBe('Next Bay boat: Paper boat in gold');
  });
  test('every look in the track: the last boat, and "Every … look, both years"', () => {
    const all = STEPS.filter((s) => s.track === 'sea').map(stepKey);
    const card = nextBoatCard('sea', earned(all), { bay: 0, sea: 720 }, 30)!;
    expect(card.line).toBe('Every Open Sea look, both years');
    expect(card.title.startsWith('Next')).toBe(false);
  });
});

describe('a boat look\'s label', () => {
  test('year 1 says how it is earned; year 2 says its colors', () => {
    const paperBay = STEPS.find((s) => s.kind === 'paper' && s.track === 'bay' && s.year === 1)!;
    const paperSea2 = STEPS.find((s) => s.kind === 'paper' && s.track === 'sea' && s.year === 2)!;
    expect(stepLabel(paperBay)).toBe('Bay · First solved day');
    expect(stepLabel(paperSea2)).toBe('Open Sea · jewel tones');
  });
});
