// Training's numbers for one row (docs/TRAINING-PLAN.md, "What each row shows"). Pure, no React.
// The field: every guess you could have made, weighed against the fleets left before the row (the best and worst
// average, and the helper's top picks). It's heavy (every guess against every fleet left), so the screen asks for it
// through the worker. A row's own numbers (skill, luck and the rest) are quick once the field is known.
import { SHIP_COUNT } from '../game';
import type { Helper } from '../review';
import { allFleets, fleetsLeft, outcome, split, type Clue, type Fleet } from './fleets';
import { openerFor } from './helpers';

export type Pick = { guess: Fleet; worst: number; avg: number; bits: number; fits: boolean };
// bestAvg and worstAvg count a guess's own fleet as done (0 left), so a guess that could win is worth more than one
// that can't: with one fleet left, playing it is the best row there is and anything else the worst.
export type Field = { before: number; bestAvg: number; worstAvg: number; top: Pick[] };

// How a guess splits the fleets left, in the three ways the helpers weigh it.
function weigh(guess: Fleet, fleets: Fleet[], fits: boolean): Pick {
  let worst = 0, sumSq = 0, bits = 0;
  for (const n of split(guess, fleets).values()) {
    worst = Math.max(worst, n);
    sumSq += n * n;
    bits -= (n / fleets.length) * Math.log2(n / fleets.length);
  }
  return { guess, worst, avg: sumSq / fleets.length, bits, fits };
}

// Each helper's order of preference (as in helpers.ts): the pilot the smallest worst case, the mapmaker the most
// information, the ferry captain the smallest worst case among fleets that still fit. Ties go to a guess that fits.
const BETTER: Record<Helper, (a: Pick, b: Pick) => number> = {
  knuth: (a, b) => a.worst - b.worst || Number(b.fits) - Number(a.fits) || a.avg - b.avg,
  explorer: (a, b) => b.bits - a.bits || Number(b.fits) - Number(a.fits),
  steady: (a, b) => Number(b.fits) - Number(a.fits) || a.worst - b.worst || a.avg - b.avg,
};

// Before any row and with no hints, a guess's worth depends only on its shape (how its ships repeat), so one guess
// of each shape stands for all of them, in the colors of the helper's opener. This keeps row 1 quick.
const SHAPES = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 1], [0, 0, 0, 1, 1], [0, 0, 0, 1, 2], [0, 0, 1, 1, 2], [0, 0, 1, 2, 3], [0, 1, 2, 3, 4]];
function shapeGuesses(helper: Helper, dateKey: string): Fleet[] {
  const opener = openerFor(helper, dateKey);
  const colors = [...new Set(opener)];
  for (let s = 0; s < SHIP_COUNT; s++) if (!colors.includes(s)) colors.push(s);
  return SHAPES.map((shape) => shape.map((n) => colors[n]));
}

const TOP = 3;
export function rowField(helper: Helper, clues: Clue[], slots: number, dateKey: string): Field {
  const all = allFleets(slots);
  const left = fleetsLeft(clues, all);
  const fresh = clues.length === 0 && slots === SHAPES[0].length;
  const fitting = new Set(left);
  const picks = (fresh ? shapeGuesses(helper, dateKey) : all).map((guess) => weigh(guess, left, fresh || fitting.has(guess)));
  let bestAvg = Infinity, worstAvg = 0;
  for (const p of picks) { const a = doneAvg(p.avg, p.fits, left.length); bestAvg = Math.min(bestAvg, a); worstAvg = Math.max(worstAvg, a); }
  const top = [...picks].sort(BETTER[helper]).slice(0, TOP);
  return { before: left.length, bestAvg, worstAvg, top };
}

export type RowScore = {
  skill: number;    // 0 to 99: how well the guess narrowed the fleets on average, from the worst guess (0) to the best (99)
  luck: number;     // 0 to 99: the chance its clues would have left more fleets than they did (50 is usual)
  expected: number; // fleets it leaves on average
  left: number;     // fleets it actually left
  chance: number;   // the chance it was the fleet, 0 to 1
  bits: number;     // information gained, in bits
};

// A row's numbers: its guess against the fleets left before it (fleets), with the field for that row.
export function rowScore(guess: Fleet, fleets: Fleet[], field: Field, actual: Fleet): RowScore {
  const groups = split(guess, fleets);
  const total = fleets.length;
  const left = groups.get(outcome(guess, actual)) ?? 0;
  let avg = 0, more = 0, same = 0;
  for (const n of groups.values()) {
    avg += (n * n) / total;
    if (n > left) more += n; else if (n === left) same += n;
  }
  return {
    skill: skillOf(doneAvg(avg, fleets.some((f) => f.every((s, i) => s === guess[i])), total), field),
    luck: Math.round(99 * (more + same / 2) / total),
    expected: avg,
    left,
    chance: fleets.some((f) => f.every((s, i) => s === guess[i])) ? 1 / total : 0,
    bits: Math.log2(total / Math.max(1, left)),
  };
}

// Fleets a guess leaves on average when finding the fleet counts as none left (its own group of 1 becomes 0).
const doneAvg = (avg: number, fits: boolean, total: number) => avg - (fits ? 1 / total : 0);

// Skill for a guess that leaves `avg` fleets on average: 99 for the best guess there was, 0 for the worst.
function skillOf(avg: number, field: Field): number {
  const range = field.worstAvg - field.bestAvg;
  return range <= 0 ? 99 : Math.round(99 * Math.min(1, Math.max(0, (field.worstAvg - avg) / range)));
}
