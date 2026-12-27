import { describe, expect, test } from 'vitest';
import { boatList, newStepCard, newestBoat, nextHarborBoat, nextBoatCard, nextNewBoat, stepLabel, stepName, withArticle } from './boatCards';
import { BADGES, STEPS, stepKey, type Ladder } from './badges';
import type { Wins } from '../model/fleet';

const earned = (keys: string[]) => Object.fromEntries(keys.map((k) => [k, '2026-12-01']));
// Where a player stands: wins, streak, days played, looks earned, and wins when the newest look came (rules/badges.ts).
const at = (looks: Record<string, string>, wins: Wins, streak: number, daysPlayed: number, base: Wins = { bay: 0, sea: 0 }): Ladder =>
  ({ wins, streak, daysPlayed, earned: looks, base });
const streakBoats = STEPS.filter((s) => s.track === 'bay' && s.need <= 30).map(stepKey);

describe('the boat card when nothing new came today', () => {
  test('a new player: the paper boat is next, on the first win', () => {
    expect(nextBoatCard('bay', {}, at({}, { bay: 0, sea: 0 }, 0, 0))).toEqual({ kind: 'paper', title: 'Next up: Paper boat', line: '0/1 Bay win', toGo: 1, counts: 'wins' });
  });
  test('the streak is further from done: show the streak', () => {
    const looks = earned(['paper:color', 'kayak:color', 'rowboat:color']);
    const card = nextBoatCard('bay', looks, at(looks, { bay: 3, sea: 0 }, 1, 3))!;
    expect(card.title).toBe('Next up: Canoe');
    expect(card.line).toBe('1/7 day streak');
  });
  test('the wins are further from done: show the wins, named by game', () => {
    expect(nextBoatCard('sea', {}, at({}, { bay: 9, sea: 0 }, 5, 9))!.line).toBe('0/1 Open Sea win');
    const looks = earned(streakBoats);
    expect(nextBoatCard('bay', looks, at(looks, { bay: 38, sea: 0 }, 30, 38))!.line).toBe('38/45 Bay wins');
  });
  test('the Catamaran asks for 30 days in a row at most', () => {
    const looks = earned(streakBoats);
    expect(nextBoatCard('bay', looks, at(looks, { bay: 44, sea: 0 }, 5, 44))!.line).toBe('5/30 day streak');
    expect(nextBoatCard('bay', looks, at(looks, { bay: 44, sea: 0 }, 5, 44))!.toGo).toBe(25); // the buoy: the further of the two
  });
  test('after the streak months: just the wins, 30 after the newest boat', () => {
    const looks = earned([...streakBoats, 'catamaran:color']);
    expect(nextBoatCard('bay', looks, at(looks, { bay: 62, sea: 0 }, 2, 70, { bay: 45, sea: 0 }))!.line).toBe('62/75 Bay wins');
  });
  test('not loaded yet: "Almost there"', () => {
    expect(nextBoatCard('bay', {}, null)!.line).toBe('Almost there');
  });
  test('year 2 looks name their colors', () => {
    const looks = earned(STEPS.filter((s) => s.track === 'bay' && s.year === 1).map(stepKey));
    expect(nextBoatCard('bay', looks, at(looks, { bay: 380, sea: 0 }, 30, 380, { bay: 375, sea: 0 }))!.title).toBe('Next up: Paper boat in gold');
  });
  test('every look in the track: the last boat, and "Every … look, both years"', () => {
    const looks = earned(STEPS.filter((s) => s.track === 'sea').map(stepKey));
    const card = nextBoatCard('sea', looks, at(looks, { bay: 0, sea: 980 }, 30, 980))!;
    expect(card.line).toBe('Every Open Sea look, both years');
    expect(card.title.startsWith('Next up')).toBe(false);
  });
});

describe('a boat look\'s label', () => {
  test('year 1 says how it is earned; year 2 says its colors', () => {
    const paperBay = STEPS.find((s) => s.kind === 'paper' && s.track === 'bay' && s.year === 1)!;
    const paperSea2 = STEPS.find((s) => s.kind === 'paper' && s.track === 'sea' && s.year === 2)!;
    expect(stepLabel(paperBay)).toBe('Bay · First win');
    expect(stepLabel(paperSea2)).toBe('Open Sea · jewel tones');
  });
});

describe('the card for a look just earned', () => {
  const step = (kind: string, track: 'bay' | 'sea', year: 1 | 2 = 1) => STEPS.find((s) => s.kind === kind && s.track === track && s.year === year)!;
  test('says what earned it, as a sentence', () => {
    expect(newStepCard(step('paper', 'sea'), true)).toEqual({ tag: 'New boat', line: 'Yours for your first Open Sea win.' });
    expect(newStepCard(step('kayak', 'bay'), true).line).toBe('Yours for 2 days in a row in the Bay.');
    expect(newStepCard(step('ferry', 'bay'), true).line).toBe('Yours for 30 more Bay wins.');
    expect(newStepCard(step('galleon', 'bay'), true).line).toBe('Yours for a full year: 360 Bay wins.');
    expect(newStepCard(step('paper', 'bay', 2), false).line).toBe('Yours in gold, for another year in the Bay.');
  });
  test("a boat already in the fleet in its other look is a new look, not a new boat", () => {
    expect(newStepCard(step('paper', 'sea'), false).tag).toBe('New look');
  });
});

describe('boat names in sentences', () => {
  test('a or an', () => {
    expect(withArticle('Canoe')).toBe('a Canoe');
    expect(withArticle('Outrigger')).toBe('an Outrigger');
    expect(withArticle('Ocean liner')).toBe('an Ocean liner');
  });
  test('year-2 looks say their colors', () => {
    const gold = STEPS.find((st) => st.year === 2 && st.look === 'gold')!;
    expect(stepName(gold)).toBe(`${gold.name} in gold`);
    expect(stepName(STEPS[0])).toBe(STEPS[0].name);
  });
  test('lists read naturally', () => {
    expect(boatList(['canoe'])).toBe('the Canoe');
    expect(boatList(['kayak', 'canoe'])).toBe('the Kayak and the Canoe');
    expect(boatList(['paper', 'kayak', 'canoe'])).toBe('the Paper boat, the Kayak and the Canoe');
    expect(boatList([])).toBe('');
  });
});

describe('the welcome card teases the next new boat', () => {
  const bay = STEPS.filter((st) => st.track === 'bay');
  const sea = STEPS.filter((st) => st.track === 'sea');
  test('a new player: the first Bay boat (Bay wins a tie)', () => {
    expect(nextNewBoat({})).toBe(bay[0]);
  });
  test('further along in the Open Sea: its next boat, never one already earned in the Bay', () => {
    const got = earned([stepKey(bay[0]), stepKey(sea[0]), stepKey(sea[1]), stepKey(sea[2])]);
    expect(nextNewBoat(got)).toBe(sea[3]);
  });
  test('every look in: nothing to tease', () => {
    expect(nextNewBoat(earned(STEPS.map(stepKey)))).toBe(null);
  });
});

describe('the newest boat in the harbor', () => {
  test('the latest day wins', () => {
    expect(newestBoat({ paper: '2026-12-01', kayak: '2026-12-02' })).toBe('kayak');
  });
  test('several on the same day (after a repair, say): the biggest', () => {
    expect(newestBoat({ paper: '2026-12-02', kayak: '2026-12-02', canoe: '2026-12-02' })).toBe('canoe');
  });
  test('no boats yet', () => {
    expect(newestBoat({})).toBe(null);
  });
});

describe('the next boat into the harbor', () => {
  test('a new player: the paper boat', () => {
    expect(nextHarborBoat({})).toBe('paper');
  });
  test('the first boat not yet earned', () => {
    expect(nextHarborBoat({ paper: '2026-12-01', kayak: '2026-12-02', rowboat: '2026-12-03' })).toBe('canoe');
  });
  test('every boat in: none', () => {
    expect(nextHarborBoat(Object.fromEntries(BADGES.map((b) => [b.kind, '2026-12-01'])))).toBe(null);
  });
});
