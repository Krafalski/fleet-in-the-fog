import { describe, expect, test } from 'vitest';
import { NO_TIPS_YET, started, tapped, teaching } from './harborTeaching';
import type { NoteKey } from './harborNotes';

const ALL: NoteKey[] = ['pier', 'next', 'fleet', 'animal', 'sand'];
const MON = '2027-01-04';

describe('teaching "tap anything" in the harbor', () => {
  test('a first harbor: the pill, and the ring on the day\'s animal', () => {
    expect(teaching(NO_TIPS_YET, MON, ALL)).toEqual({ pill: true, ring: 'animal' });
  });
  test('the ring moves on as each thing is tapped: the animal, the pier boat, the fleet, then none', () => {
    let tips = started(NO_TIPS_YET, MON);
    tips = tapped(tips, 'animal', MON);
    expect(teaching(tips, MON, ALL)).toEqual({ pill: false, ring: 'pier' });
    tips = tapped(tips, 'sand', MON); // tapping something else doesn't skip one
    expect(teaching(tips, MON, ALL).ring).toBe('pier');
    tips = tapped(tapped(tips, 'pier', MON), 'fleet', MON);
    expect(teaching(tips, MON, ALL)).toEqual({ pill: false, ring: null });
  });
  test('a harbor without the next thing to teach rings the one after (a loss has no animal or pier boat)', () => {
    expect(teaching(NO_TIPS_YET, MON, ['fleet', 'sand']).ring).toBe('fleet');
    expect(teaching(NO_TIPS_YET, MON, ['ghost', 'sand']).ring).toBe(null);
  });
  test('with Descriptions off (quiet mode), no pill and no ring', () => {
    expect(teaching(NO_TIPS_YET, '2026-12-01', ['animal', 'pier'], false)).toEqual({ pill: false, ring: null });
  });
  test('it stops after three days, tapped or not', () => {
    const tips = started(NO_TIPS_YET, MON);
    expect(teaching(tips, '2027-01-06', ALL)).toEqual({ pill: true, ring: 'animal' }); // the third day
    expect(teaching(tips, '2027-01-07', ALL)).toEqual({ pill: false, ring: null });   // the fourth
  });
  test('started keeps the first day', () => {
    expect(started(started(NO_TIPS_YET, MON), '2027-01-05').since).toBe(MON);
  });
});
