// Training's math, part 3 (docs/TRAINING-PLAN.md, "The helpers"): given the clues so far, each helper's next guess.
// Pure, no React. The pilot and the mapmaker weigh every fleet as a guess, which is heavy after row 1, so the screen
// asks through data/solverWorker.ts (off the main thread).
import { hashString, seededRandom, SHIP_COUNT } from '../game';
import type { Helper } from '../review';
import { allFleets, fleetsLeft, split, type Clue, type Fleet } from './fleets';

// Each helper's opening shape (rechecked in fleets.test.ts): the pilot's two of one ship and three
// singles leaves at most 1,303 fleets; the mapmaker's two pairs and a single leaves about 856 on average. The ferry
// captain opens like the pilot (any opener still fits every clue at the start).
const SHAPES: Record<Helper, number[]> = { knuth: [0, 0, 1, 2, 3], explorer: [0, 0, 1, 1, 2], steady: [0, 0, 1, 2, 3] };

// The opener's colors and order change with the day (the same for everyone, every time that review opens), so nobody
// learns "it must be purple, purple, yellow"; only the shape matters.
export function openerFor(helper: Helper, dateKey: string): Fleet {
  const rand = seededRandom(hashString(`pilot:${dateKey}:${helper}`));
  const ships = shuffle([...Array(SHIP_COUNT).keys()], rand);
  return shuffle(SHAPES[helper].map((n) => ships[n]), rand);
}
function shuffle<T>(items: T[], rand: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

// How good a guess is to each helper (lower is better). Knuth: the most fleets it could leave. The mapmaker: the
// fleets it leaves on average weighed by how they split (minus the information it gives, in bits).
const COST: Record<Exclude<Helper, 'steady'>, (groups: Map<number, number>, total: number) => number> = {
  knuth: (groups) => Math.max(...groups.values()),
  explorer: (groups, total) => {
    let bits = 0;
    for (const n of groups.values()) bits -= (n / total) * Math.log2(n / total);
    return -bits;
  },
};

// The helper's next guess, from the clues so far (rows and hints). slots: 5 for the Open Sea.
export function nextGuess(helper: Helper, clues: Clue[], slots: number, dateKey: string): Fleet {
  if (!clues.some((c) => c.kind === 'row') && slots === SHAPES[helper].length) return openerFor(helper, dateKey);
  const left = fleetsLeft(clues, allFleets(slots));
  if (left.length <= 2) return left[0]; // one left: that's it; two: guess one of them (it can't do better)
  // The ferry captain only guesses fleets that still fit; of those, the one whose worst case is smallest.
  const choices = helper === 'steady' ? left : allFleets(slots);
  const cost = helper === 'steady' ? COST.knuth : COST[helper];
  const fitting = new Set(left);
  let best = choices[0], bestCost = Infinity, bestFits = false;
  for (const guess of choices) {
    const c = cost(split(guess, left), left.length);
    const fits = fitting.has(guess);
    // Ties go to a guess that could be the fleet (it might win now), then to the first found.
    if (c < bestCost - 1e-9 || (Math.abs(c - bestCost) <= 1e-9 && fits && !bestFits)) {
      best = guess; bestCost = c; bestFits = fits;
    }
  }
  return best;
}
