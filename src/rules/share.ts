// The spoiler-free result players can paste into the day's Reddit thread.
// It shows how the guesses went, never which ships were in the fleet.
//   ⬛ right ship, right spot    ⬜ right ship, wrong spot    🟦 not in the fleet    🚢🚢🚢🚢 the winning row
// Squares are all the same width, so the rows line up as a neat grid on every phone.
// Easy (and Practice "under each ship") shows a mark for each spot, in order.
// Hard shows totals for each row, anchors first, so the order gives nothing away.
import { MODES, SPYGLASS_COST, gameScore } from './game';
import { formatDate } from './dates';
import type { Mode } from '../model/ids';
import type { Feedback } from '../model/game';

export const SHARE_MARKS = { exact: '⬛', near: '⬜', miss: '🟦', found: '🚢' } as const;

export function shareRow(feedback: Feedback, slots: number, perSpot: boolean): string {
  if (feedback.exact === slots) return SHARE_MARKS.found.repeat(slots); // the fleet found: a row of ships
  if (perSpot && feedback.spots) return feedback.spots.map((s) => SHARE_MARKS[s]).join('');
  const misses = Math.max(0, slots - feedback.exact - feedback.near);
  return SHARE_MARKS.exact.repeat(feedback.exact) + SHARE_MARKS.near.repeat(feedback.near) + SHARE_MARKS.miss.repeat(misses);
}

type ShareInput = {
  dateKey: string;
  mode: Mode;
  won: boolean;
  guesses: number;           // guesses that count (the first game of the day)
  hints: number;             // hints used in that game; each one adds 1 to the score
  spyglasses?: number;       // spyglasses used
  spyPoints?: number;        // what they added to the score (golden ones add 0)
  creature: string | null;   // the creature sighted, when solved
  streak: number | null;
  rows: Feedback[] | null;   // the counted game's rows; null when the board on screen is a replay
  perSpot: boolean;
};

// "Solved in 7 + 1 lookout + 1 Spyglass · Score 10". Golden Spyglasses are free, so they're listed apart:
// "Solved in 7 · 2 golden Spyglasses (free) · Score 7". With no extras, it's just "Solved in 7".
export function solvedLine(guesses: string | number, hints: number, spyglasses = 0, spyPoints = 0, score?: number): string {
  const paidSpy = Math.round(spyPoints / SPYGLASS_COST);
  const goldenSpy = Math.max(0, spyglasses - paidSpy);
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const added = [
    hints ? plural(hints, 'lookout', 'lookouts') : '',
    paidSpy ? plural(paidSpy, 'Spyglass', 'Spyglasses') : '',
  ].filter(Boolean);
  const free = goldenSpy ? ` · ${plural(goldenSpy, 'golden Spyglass', 'golden Spyglasses')} (free)` : '';
  if (!added.length && !free) return `Solved in ${guesses}`;
  return `Solved in ${guesses}${added.length ? ` + ${added.join(' + ')}` : ''}${free} · Score ${score ?? gameScore(Number(String(guesses).split('/')[0]), hints, spyPoints)}`;
}

export function shareText({ dateKey, mode, won, guesses, hints, spyglasses = 0, spyPoints = 0, creature, streak, rows, perSpot }: ShareInput): string {
  const { slots, maxGuesses, label } = MODES[mode];
  const lines = [`Fleet in the Fog · ${formatDate(dateKey, false)} · ${label}`];
  lines.push(won
    ? `${solvedLine(`${guesses}/${maxGuesses}`, hints, spyglasses, spyPoints, gameScore(guesses, hints, spyPoints))}${creature ? ` · ${creature} sighted` : ''}`
    : `The fleet slipped away (${guesses}/${maxGuesses})`);
  if (rows) lines.push(...rows.map((f) => shareRow(f, slots, perSpot)));
  if (streak) lines.push(`Streak: ${streak} ${streak === 1 ? 'day' : 'days'}`);
  return lines.join('\n');
}
