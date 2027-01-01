// Training's math, part 2 (docs/TRAINING-PLAN.md, "What's now certain"): what every fleet left agrees on. Pure.
import type { Ship } from '../../model/ids';
import { SHIP_COUNT } from '../game';
import type { Fleet } from './fleets';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';

export type Knowledge = {
  spots: (Ship | null)[]; // a ship known in its spot (it glows), or null while the spot is open
  atLeast: number[];      // per ship: how many the fleet surely has ("at least 1 red")
  atMost: number[];       // per ship: the most any fleet left has (atLeast === atMost: the count is known)
  ruledOut: Ship[];       // ships in none of the fleets left (slashed)
  possible: boolean[][];  // per spot, per ship: does some fleet left have this ship in this spot?
};

export function knowledgeOf(fleets: Fleet[], slots: number, ships = SHIP_COUNT): Knowledge {
  const spots: (Ship | null)[] = Array.from({ length: slots }, (_, i) =>
    fleets.length > 0 && fleets.every((f) => f[i] === fleets[0][i]) ? fleets[0][i] : null);
  const atLeast = Array.from({ length: ships }, () => (fleets.length > 0 ? slots : 0));
  const atMost = new Array<number>(ships).fill(0);
  const anywhere = new Array<boolean>(ships).fill(false);
  const possible = Array.from({ length: slots }, () => new Array<boolean>(ships).fill(false));
  for (const fleet of fleets) {
    for (let s = 0; s < ships; s++) {
      const n = fleet.filter((ship) => ship === s).length;
      atLeast[s] = Math.min(atLeast[s], n);
      atMost[s] = Math.max(atMost[s], n);
      if (n > 0) anywhere[s] = true;
    }
    fleet.forEach((ship, i) => { possible[i][ship] = true; });
  }
  const ruledOut = fleets.length > 0 ? anywhere.flatMap((seen, s) => (seen ? [] : [s])) : [];
  return { spots, atLeast, atMost, ruledOut, possible };
}

// The row (0-based) where each spot first became known, or null: for "you could have known" (explain.ts, later).
export function knownSince(byRow: Knowledge[], slots: number): (number | null)[] {
  return Array.from({ length: slots }, (_, i) => {
    const row = byRow.findIndex((k) => k.spots[i] !== null);
    return row === -1 ? null : row;
  });
}

// How each ship in a row looks once its clues are in:
// - 'known': every fleet left has it in this spot (it glows);
// - 'sure': surely in the fleet, and it could still be in this spot (a softer dashed mark);
// - 'elsewhere': surely in the fleet, but no fleet left has it in this spot, so it goes somewhere else (dashed, greyed);
// - 'out': in no fleet left, or every one of its kind is already found in other spots, so this one can't be right
//   (a slash through it);
// - null: nothing sure to say.
export type SlotMark = 'known' | 'sure' | 'elsewhere' | 'out' | null;
export function slotMarks(known: Knowledge, ships: Ship[]): SlotMark[] {
  return ships.map((ship, i) => {
    if (known.spots[i] === ship) return 'known';
    if (known.ruledOut.includes(ship)) return 'out';
    const found = known.spots.filter((s) => s === ship).length;
    if (found > 0 && found === known.atMost[ship]) return 'out';
    if (known.atLeast[ship] === 0) return null;
    return known.possible[i]?.[ship] ? 'sure' : 'elsewhere';
  });
}

// How many of a ship the fleet has, for a count on its dashed marks: the number once every fleet left agrees,
// or '?' while it could be more than one number.
export function shipCount(known: Knowledge, ship: Ship): string {
  return known.atLeast[ship] === known.atMost[ship] ? String(known.atLeast[ship]) : '?';
}

// The count to show on each dashed ship ('sure' or 'elsewhere'), where the row has two or more dashed ships of that
// kind (null on every other ship).
export function sureCounts(known: Knowledge, ships: Ship[], marks: SlotMark[]): (string | null)[] {
  const isDashed = (i: number) => marks[i] === 'sure' || marks[i] === 'elsewhere';
  const dashed = (ship: Ship) => ships.filter((s, i) => s === ship && isDashed(i)).length;
  return ships.map((ship, i) => (isDashed(i) && dashed(ship) >= 2 ? shipCount(known, ship) : null));
}

// The same, read out for screen readers: "Known: Purple junk in spot 5. At least 1 Red mailboat. Ruled out: Blue tug."
export function knownLine(known: Knowledge): string {
  const name = (ship: Ship) => SHIP_NAMES[SHIP_KINDS[ship]];
  const spots = known.spots.flatMap((ship, i) => (ship === null ? [] : [`${name(ship)} in spot ${i + 1}`]));
  const inSpot = (ship: Ship) => known.spots.filter((s) => s === ship).length;
  const more = known.atLeast.flatMap((n, ship) => (n > inSpot(ship) ? [`at least ${n} ${name(ship)}`] : []));
  const parts = [
    spots.length ? `Known: ${spots.join(', ')}.` : '',
    more.length ? `${more.join(', ').replace(/^a/, 'A')}.` : '',
    known.ruledOut.length ? `Ruled out: ${known.ruledOut.map(name).join(', ')}.` : '',
  ];
  return parts.filter(Boolean).join(' ');
}
