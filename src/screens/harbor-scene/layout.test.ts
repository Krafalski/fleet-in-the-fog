import { describe, expect, test } from 'vitest';
import { ANIMALS, AWARDS, STAGES, animalPlace, nautilusPlace, orcaPlace, sharesOrcaPath, visitorPlace, type AnimalPlace, type Frame } from './layout';

// Where a swimmer's left edge is, t seconds into the win screen (null: not on its way yet). A negative start is a
// delay: that many swims' worth of seconds before it sets off.
function xAt(place: AnimalPlace, t: number): number | null {
  const { from, to, seconds, start } = place.swim!;
  const progress = start < 0 ? (t + start * seconds) / seconds : start + t / seconds;
  if (progress < 0) return null;
  return from + (to - from) * progress;
}

describe('the nautilus trails the visitor (nautilusPlace)', () => {
  for (const frame of ['wide', 'tall'] as Frame[]) {
    const visitor = visitorPlace(frame, 'seadragon', null)!;
    const nautilus = nautilusPlace(frame, visitor)!;

    test(`${frame}: no visitor, the nautilus keeps its own drift`, () => {
      expect(nautilusPlace(frame, null)).toBe(AWARDS[frame].nautilus);
    });

    test(`${frame}: it comes in from the right, after the visitor, facing left like it`, () => {
      expect(nautilus.facing).toBe('left');
      expect(nautilus.swim!.from).toBe(STAGES[frame].w + 20);
      expect(nautilus.swim!.start).toBeLessThan(visitor.swim!.start); // a longer wait than the visitor's
    });

    test(`${frame}: on the first crossing it never catches the visitor's tail`, () => {
      const tail = 44 * visitor.members[0].size; // the visitor's width
      for (let t = 0; t < 120; t += 0.25) {
        const v = xAt(visitor, t);
        const n = xAt(nautilus, t);
        if (v === null || n === null) continue;
        if (v <= visitor.swim!.to) break; // the visitor is gone
        expect(n).toBeGreaterThan(v + tail);
      }
    });

    test(`${frame}: centred on the visitor's depth`, () => {
      const middle = (p: AnimalPlace) => p.at.y + 16 * p.members[0].size;
      expect(Math.abs(middle(nautilus) - middle(visitor))).toBeLessThan(0.01);
    });
  }
  test('the orca faces the way her lane goes, even on the squid\'s lane (he swims tail first)', () => {
    for (const frame of ['wide', 'tall'] as Frame[]) {
      expect(orcaPlace(frame, 'squid').facing).toBe(undefined);
      expect(orcaPlace(frame, 'shark').facing).toBe(undefined);
    }
  });
  test('the orca takes the day\'s animal\'s path; a still animal or the whale lends her the shark\'s lane', () => {
    for (const frame of ['wide', 'tall'] as const) {
      expect(orcaPlace(frame, 'shark').swim).toBe(ANIMALS[frame].shark!.swim);
      expect(sharesOrcaPath(frame, 'octopus')).toBe(true);
      expect(orcaPlace(frame, 'octopus').swim).toBe(animalPlace(frame, 'octopus').swim);
      expect(sharesOrcaPath(frame, 'whale')).toBe(false);
      expect(orcaPlace(frame, 'whale').swim).toBe(ANIMALS[frame].shark!.swim);
      expect(orcaPlace(frame, null).swim).toBe(ANIMALS[frame].shark!.swim);
    }
  });
});
