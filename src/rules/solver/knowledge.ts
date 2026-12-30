// Training's math, part 2 (docs/TRAINING-PLAN.md, "What's now certain"): what every fleet left agrees on. Pure.
import type { Ship } from '../../model/ids';
import { SHIP_COUNT } from '../game';
import type { Fleet } from './fleets';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';

export type Knowledge = {
  spots: (Ship | null)[]; // a ship known in its spot (it glows), or null while the spot is open
  atLeast: number[];      // per ship: how many the fleet surely has ("at least 1 red")
  ruledOut: Ship[];       // ships in none of the fleets left (dimmed)
};

export function knowledgeOf(fleets: Fleet[], slots: number, ships = SHIP_COUNT): Knowledge {
  const spots: (Ship | null)[] = Array.from({ length: slots }, (_, i) =>
    fleets.length > 0 && fleets.every((f) => f[i] === fleets[0][i]) ? fleets[0][i] : null);
  const atLeast = Array.from({ length: ships }, () => (fleets.length > 0 ? slots : 0));
  const anywhere = new Array<boolean>(ships).fill(false);
  for (const fleet of fleets) {
    for (let s = 0; s < ships; s++) {
      const n = fleet.filter((ship) => ship === s).length;
      atLeast[s] = Math.min(atLeast[s], n);
      if (n > 0) anywhere[s] = true;
    }
  }
  const ruledOut = fleets.length > 0 ? anywhere.flatMap((seen, s) => (seen ? [] : [s])) : [];
  return { spots, atLeast, ruledOut };
}

// The row (0-based) where each spot first became known, or null: for "you could have known" (explain.ts, later).
export function knownSince(byRow: Knowledge[], slots: number): (number | null)[] {
  return Array.from({ length: slots }, (_, i) => {
    const row = byRow.findIndex((k) => k.spots[i] !== null);
    return row === -1 ? null : row;
  });
}

// How each ship in a row looks once its clues are in: 'known' (every fleet left has it in this spot: it glows),
// 'sure' (surely in the fleet, and this spot is still open: a softer mark), 'out' (in no fleet left: dimmed), or null
// (nothing sure to say; also a ship sitting in a spot that's known to hold a different ship).
export type SlotMark = 'known' | 'sure' | 'out' | null;
export function slotMarks(known: Knowledge, ships: Ship[]): SlotMark[] {
  return ships.map((ship, i) => {
    if (known.spots[i] === ship) return 'known';
    if (known.ruledOut.includes(ship)) return 'out';
    return known.atLeast[ship] > 0 && known.spots[i] === null ? 'sure' : null;
  });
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
