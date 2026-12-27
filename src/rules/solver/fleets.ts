// Training's math, part 1 (docs/TRAINING-PLAN.md): every fleet the Open Sea could hide, and which still fit the clues.
// Pure, no React. The heavy helpers (helpers.ts) call these millions of times, so the scoring here is a fast copy of
// rules/game.ts score, with a test that they always agree.
import type { Ship } from '../../model/ids';
import type { Feedback } from '../../model/game';
import { SHIP_COUNT } from '../game';

export type Fleet = Ship[];

// A clue: a row and its totals, a Lookout's ruled-out ship, or a spyglass's ship in its spot.
export type Clue =
  | { kind: 'row'; guess: Fleet; feedback: Feedback }
  | { kind: 'out'; ship: Ship }
  | { kind: 'pinned'; spot: number; ship: Ship };

// Every fleet with this many spots: each spot any of the 6 ships, repeats allowed (6^5 = 7,776 for the Open Sea).
const cache = new Map<number, Fleet[]>();
export function allFleets(slots: number, ships = SHIP_COUNT): Fleet[] {
  const key = slots * 100 + ships;
  if (!cache.has(key)) {
    const fleets: Fleet[] = [];
    for (let n = 0; n < ships ** slots; n++) {
      const fleet: Fleet = [];
      for (let i = slots - 1, rest = n; i >= 0; i--, rest = Math.floor(rest / ships)) fleet[i] = rest % ships;
      fleets.push(fleet);
    }
    cache.set(key, fleets);
  }
  return cache.get(key)!;
}

// The totals a guess would get against a fleet, as one number (exact * 10 + near), for counting outcomes quickly.
const counts = new Int8Array(2 * SHIP_COUNT);
export function outcome(guess: Fleet, fleet: Fleet): number {
  let exact = 0, near = 0;
  counts.fill(0);
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === fleet[i]) exact++;
    else { counts[guess[i]]++; counts[SHIP_COUNT + fleet[i]]++; }
  }
  for (let s = 0; s < SHIP_COUNT; s++) near += Math.min(counts[s], counts[SHIP_COUNT + s]);
  return exact * 10 + near;
}
export const outcomeOf = (feedback: Feedback) => feedback.exact * 10 + feedback.near;

export function fits(fleet: Fleet, clue: Clue): boolean {
  if (clue.kind === 'out') return !fleet.includes(clue.ship);
  if (clue.kind === 'pinned') return fleet[clue.spot] === clue.ship;
  return outcome(clue.guess, fleet) === outcomeOf(clue.feedback);
}

// The fleets that fit every clue.
export function fleetsLeft(clues: Clue[], fleets: Fleet[]): Fleet[] {
  return fleets.filter((fleet) => clues.every((clue) => fits(fleet, clue)));
}

// How a guess splits the fleets left: for each outcome it could get, how many fleets would still fit.
export function split(guess: Fleet, fleets: Fleet[]): Map<number, number> {
  const groups = new Map<number, number>();
  for (const fleet of fleets) {
    const o = outcome(guess, fleet);
    groups.set(o, (groups.get(o) ?? 0) + 1);
  }
  return groups;
}

// The most fleets a guess could leave (its worst case): what Knuth makes as small as he can.
export function worstCase(guess: Fleet, fleets: Fleet[]): number {
  let worst = 0;
  for (const n of split(guess, fleets).values()) worst = Math.max(worst, n);
  return worst;
}

// The fleets a guess leaves on average (each fleet left equally likely): the usual case, for skill and luck.
export function averageLeft(guess: Fleet, fleets: Fleet[]): number {
  if (fleets.length === 0) return 0;
  let sum = 0;
  for (const n of split(guess, fleets).values()) sum += n * n;
  return sum / fleets.length;
}

// How far a game has come, 0 to 1: the share of the information needed to find the fleet (in bits) that the clues so
// far have given. Every fleet left is 0; one fleet left is 1. Drawn as the review's fleets-left bar.
export function infoGained(left: number, slots: number, ships = SHIP_COUNT): number {
  return left <= 1 ? 1 : 1 - Math.log(left) / Math.log(ships ** slots);
}
