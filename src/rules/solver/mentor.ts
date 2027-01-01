// Practice's Mentor (docs/MENTOR-PLAN.md): what it shows while you play, worked out from the game's own rows and their
// anchors (never from the hidden fleet), plus the Lookouts and spyglasses used so far.
// - For each logged row: the fleets still left after it, and its marks from what's known now, so an earlier row's marks
//   update as new clues come in.
// - For any full row (yours, or a helper's pick): whether it could be the fleet, and the fleets it would leave.
// Plain functions, no React.
import { allFleets, averageLeft, fleetsLeft, worstCase, type Clue, type Fleet } from './fleets';
import { hintsOf } from './fromGame';
import { knowledgeOf, slotMarks, sureCounts, type SlotMark } from './knowledge';
import { slotsOf } from '../reducer';
import type { GameState } from '../../model/game';

export type MentorRow = { left: number; marks: SlotMark[]; counts: (string | null)[] }; // counts: see sureCounts
// A full row's outlook: could it be the fleet, and the fleets it would leave on average and at worst (the exact count
// depends on the anchors it gets).
export type Outlook = { couldBe: boolean; average: number; worst: number };

type Hint = ReturnType<typeof hintsOf>[number];
const hintClue = (h: Hint): Clue => (h.kind === 'out' ? { kind: 'out', ship: h.ship } : { kind: 'pinned', spot: h.spot, ship: h.ship });
const rowClue = (game: GameState, row: number): Clue => ({ kind: 'row', guess: game.guesses[row] as Fleet, feedback: game.feedback[row] });

// Every clue so far: the logged rows and every hint used. What the helpers are asked with.
export function mentorClues(game: GameState): Clue[] {
  return [...hintsOf(game).map(hintClue), ...game.guesses.map((_, row) => rowClue(game, row))];
}

// Each logged row's count and marks, and the fleets that still fit everything. The fleets are filtered once, row by
// row (a row counts the hints used up to it), so a 6-spot game's 46,656 fleets are only walked one time.
export function mentorState(game: GameState): { rows: MentorRow[]; fleets: Fleet[] } {
  const hints = hintsOf(game);
  let fleets = allFleets(slotsOf(game));
  const lefts: number[] = [];
  let beforeLast = fleets;
  game.guesses.forEach((_, row) => {
    beforeLast = fleets;
    const used = hints.filter((h) => (row === 0 ? h.row <= 0 : h.row === row)).map(hintClue);
    fleets = fleetsLeft([...used, rowClue(game, row)], fleets);
    lefts.push(fleets.length);
  });
  // Hints used since the last row count toward what's known now.
  fleets = fleetsLeft(hints.filter((h) => h.row > game.guesses.length - 1 && h.row > 0).map(hintClue), fleets);
  // Once the fleet is found, every spot is known and the earlier rows would all fade. So they keep the marks from
  // just before the winning row (what was learned along the way), and the winning row glows.
  const last = game.guesses.length - 1;
  const won = last >= 0 && game.feedback[last]?.exact === slotsOf(game);
  const known = knowledgeOf(won ? beforeLast : fleets, slotsOf(game));
  const rows = game.guesses.map((guess, row) => {
    const marks: SlotMark[] = won && row === last ? guess.map(() => 'known') : slotMarks(known, guess);
    return { left: lefts[row], marks, counts: sureCounts(known, guess, marks) };
  });
  return { rows, fleets };
}

export const mentorRows = (game: GameState): MentorRow[] => mentorState(game).rows;

// What a full row would do, against the fleets that still fit.
export function outlookOf(guess: Fleet, fleets: Fleet[]): Outlook {
  return { couldBe: fleets.some((f) => f.every((s, i) => s === guess[i])), average: averageLeft(guess, fleets), worst: worstCase(guess, fleets) };
}
