// A game: the board, its rows and marks, and the player's notes. Types only. See docs/DATA-MODEL.md, Part 3 (B, C1).
import type { Mode, Ship, Spot, Status } from './ids';

export type Feedback = { exact: number; near: number; spots?: Spot[] };

export type Puzzle = {
  code: Ship[];
  // Ships greyed out before the first guess. No mode uses this right now, but the board supports it.
  ruledOut: Ship[];
};

export type GameState = {
  dateKey: string;
  mode: Mode;
  guesses: Ship[][];           // logged rows, oldest first
  feedback: Feedback[];        // feedback[i] belongs to guesses[i]
  current: (Ship | null)[];    // the row being filled in
  cursor: number | null;       // the spot the next ship goes to; null = the first empty spot
  ruledOut: Ship[];            // greyed-out ships (from hints)
  hintsUsed: number;
  status: Status;
  answer: Ship[] | null;       // only filled in once the game is over
  rounds: number;              // 1 on the first try; goes up by one with every Replay
  earlierGuesses: number;      // guesses made in rounds before this one
  perSpot: boolean;            // feedback marks under each ship (true) or totals at the end of the row
  slots?: number;              // Practice: how many spots it has (rules/practice.ts). Daily games: their mode's size
  endedOn?: string;            // Practice: the day it was finished (it's kept until the midnight after: rules/practice.ts)
  revealed: boolean;           // after a daily loss, the fleet stays in the fog until the player asks to see it
  // Spyglass (Hard, and Practice with totals only): spots a right-spot ship and locks it in place for the rest of the game.
  locked: (Ship | null)[];     // locked[i] = the ship locked in spot i, or null
  spyglasses: number;          // spyglasses used in this game
  spyglassPoints: number;      // what they added to the score (0 for a golden one, 2 for a regular one)
  // When each hint came (for Training): row = how many rows of this round were logged when it was used (0 = before
  // the first). Games saved before this was kept have none: their hints count as known from the start.
  hintLog?: HintUse[];
  // Practice: Mentor was on at some point in this game (docs/MENTOR-PLAN.md), so a win keeps no animal or chest find.
  mentored?: true;
  // The player's own note flags on finished rows, keyed "row:spot". The game never checks them.
  notes: Record<string, NoteFlag>;
  markedOut: Ship[];           // ships the player marked as out with a long press (notes only; still pickable)
  markedIn?: Ship[];           // ships brought back by a long press even though their ✕ flags would grey them (long press wins)
  // Keep trying after a loss: the row each new try starts on. Every try adds KEEP_TRYING_ROWS rows under the old ones.
  tries?: number[];
};

// ● sure it's right here · ○ in the fleet but somewhere else · ✕ not in the fleet (same idea as the anchors)
// moved: a ● flag whose ship a later row didn't keep in that spot (steel blue). It stays until the flag is cycled off.
export type NoteFlag = 'exact' | 'near' | 'no' | 'moved';

// A Lookout ruled a ship out, or a spyglass pinned a ship in its spot (the solver's clue shapes, plus the row).
export type HintUse =
  | { kind: 'out'; ship: Ship; row: number }
  | { kind: 'pinned'; spot: number; ship: Ship; row: number };

