import { describe, expect, test } from 'vitest';
import { harborNotes, type HarborNote } from './harborNotes';
import type { HarborCast } from './harbor';

const win = (over: Partial<Extract<HarborCast, { kind: 'win' }>> = {}): HarborCast => ({
  kind: 'win', harbor: 'easy', fleet: [0, 1, 2, 3], animal: 'octopus', sighted: 1, awards: [], score: 3, day: '2026-12-24', orca: null, diver: false, treasure: [],
  pier: { kind: 'kayak', look: 'color' }, arriving: false, next: { kind: 'canoe', look: 'color' }, nextBuoy: { toGo: 27, counts: 'days' },
  dolphins: null, shore: null, visitor: null, cup: null, ...over,
});
const note = (notes: HarborNote[], key: string) => notes.find((n) => n.key === key);

describe("the harbor's tap notes", () => {
  test('the pier boat: earned today says so; any other day, its line from Your fleet', () => {
    expect(note(harborNotes(win({ arriving: true })), 'pier')).toEqual({ key: 'pier', title: 'Kayak', line: 'Nice work, you earned it.' });
    expect(note(harborNotes(win()), 'pier')?.line).toBe("One seat, one paddle, back the next day. That's how it starts.");
  });
  test("the next boat and its buoy: what's left, without repeating the number as a title", () => {
    expect(note(harborNotes(win()), 'next')).toEqual({ key: 'next', title: 'Canoe, next', line: '27 more days in a row to earn it.' });
    expect(note(harborNotes(win({ nextBuoy: { toGo: 1, counts: 'wins' } })), 'next')?.line).toBe('1 more Bay win to earn it.');
    expect(note(harborNotes(win({ harbor: 'hard', nextBuoy: { toGo: 4, counts: 'wins' } })), 'next')?.line).toBe('4 more Open Sea wins to earn it.');
    expect(note(harborNotes(win({ nextBuoy: null })), 'next')?.line).toBe('Almost there.');
  });
  test("the fleet, the day's animal and the visitor", () => {
    const notes = harborNotes(win({ visitor: 'puffer' }));
    expect(note(notes, 'fleet')?.line).toBe('This is the fleet you just saved!');
    expect(note(notes, 'animal')).toEqual({ key: 'animal', title: 'Octopus', line: 'Nice job: fleet found in 3.' });
    expect(note(notes, 'visitor')?.line).toBe("It's Thursday: the pufferfish is here for a visit.");
  });
  test('rare sightings: "Rare sighting: <name>" and the why; the starfish is the shore\'s', () => {
    const notes = harborNotes(win({ awards: ['nautilus', 'starfish'], shore: { kind: 'starfish', show: 'parade', count: 5 } }));
    expect(note(notes, 'award:nautilus')).toEqual({ key: 'award:nautilus', title: 'Rare sighting: Nautilus', line: 'The same score in the Bay and the Open Sea on one day.' });
    expect(note(notes, 'award:starfish')).toBeUndefined();
    expect(note(notes, 'shore')).toEqual({ key: 'shore', title: 'Starfish', line: 'Five Bay wins from the Harbor log.' });
  });
  test("a loss's harbor: the ghost ship and what came, then the scenery", () => {
    const notes = harborNotes({ kind: 'loss', ghost: { kind: 'ghost', look: 'color' }, awards: ['hermit', 'buttercupurchin'], diver: false });
    expect(notes.map((n) => n.key)).toEqual(['ghost', 'award:hermit', 'award:buttercupurchin', 'lighthouse', 'dock', 'rocks', 'sand']);
    expect(note(notes, 'lighthouse')?.action).toBe('fleet'); // the lighthouse leads to Your fleet
    expect(note(notes, 'award:buttercupurchin')?.line).toBe('He came to keep you company.');
  });
  test('the sand is just sand', () => {
    expect(note(harborNotes(win()), 'sand')?.line).toBe("It's just sand.");
  });
  test("Training's visitors: the orca says why she came; the diver is the way in", () => {
    const tie = harborNotes(win({ orca: { result: 'tie', you: 5, knuth: 5 }, diver: true }));
    expect(tie.find((n) => n.key === 'orca')?.line).toMatch(/^You tied Knuth today: you both needed 5 steps \(guesses and hints\)\./);
    expect(harborNotes(win({ orca: { result: 'beat', you: 4, knuth: 5 } })).find((n) => n.key === 'orca')?.line)
      .toMatch(/^You beat Knuth today: you needed 4 steps \(guesses and hints\), he needed 5\./);
    expect(tie.find((n) => n.key === 'diver')?.line).toMatch(/deep dive/);
    expect(harborNotes(win()).some((n) => n.key === 'orca' || n.key === 'diver')).toBe(false);
    const waiting = harborNotes(win({ diver: true, treasure: ['coral', 'conch'] })).find((n) => n.key === 'diver');
    expect(waiting).toEqual({ key: 'diver', title: 'The diver', line: 'You tied Knuth today! Take a deep dive to collect your conch and branching coral.', action: 'review' });
  });
});
