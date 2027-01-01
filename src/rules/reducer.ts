// Everything the player can do on the board, as one state object and a list of actions.
// The reducer never knows the answer. Feedback arrives from outside (see api.ts),
// which is what lets the answer live on the server later.
import { MODES, isPractice } from './game';
import { practiceGuesses, type PracticeSetup } from './practice';
import type { Mode, Ship, Status } from '../model/ids';
import type { Feedback, GameState, NoteFlag } from '../model/game';

// Rows added each time the player taps Keep trying after a loss.
export const KEEP_TRYING_ROWS = 10;

// How many spots a game has: a practice game's own size, or its mode's.
export const slotsOf = (state: Pick<GameState, 'mode' | 'slots'>): number => state.slots ?? MODES[state.mode].slots;
// A practice game's setup, from its state.
export const setupOf = (state: GameState): PracticeSetup => ({ perSpot: state.perSpot, slots: slotsOf(state) });

// The rows a game starts with: its mode's guesses, or Practice's for its setup (rules/practice.ts).
export function firstTryRows(state: GameState): number {
  return isPractice(state.mode) ? practiceGuesses(setupOf(state)) : MODES[state.mode].maxGuesses;
}

// How many rows this board has right now: the first try's rows, plus 10 for every Keep trying. Found on a Keep
// trying, the board ends at the winning row (no empty rows after it).
export function boardRows(state: GameState): number {
  if (state.status === 'won' && state.tries?.length) return state.guesses.length;
  return firstTryRows(state) + KEEP_TRYING_ROWS * (state.tries ?? []).length;
}

// The try a row belongs to: 0 for the first try, 1 after the first Keep trying, and so on.
export function tryOfRow(state: GameState, row: number): number {
  return (state.tries ?? []).filter((start) => row >= start).length;
}
const NOTE_CYCLE: (NoteFlag | undefined)[] = [undefined, 'exact', 'near', 'no'];

export type Action =
  | { type: 'PICK_SHIP'; ship: Ship; advance?: boolean } // advance (keyboard): the chosen spot moves one to the right, like typing
  | { type: 'TAP_SLOT'; slot: number }
  | { type: 'CLEAR_ROW' }
  | { type: 'BACKSPACE' }                  // keyboard: clear the chosen spot, or else take off the rightmost ship (spyglass ships stay)
  | { type: 'MOVE_CURSOR'; by: -1 | 1 }    // keyboard arrows: choose the spot to the left or right (skips spyglass ships)
  // carry: start the next row with the ships that were in the right spot (Easy and per-spot Practice only).
  | { type: 'GUESS_SCORED'; guess: Ship[]; feedback: Feedback; status: Status; answer: Ship[] | null; carry?: boolean; flagFill?: boolean }
  | { type: 'HINT_GIVEN'; ship: Ship }
  | { type: 'REPLAY' }
  | { type: 'KEEP_TRYING'; carry?: boolean } // after a loss: 10 more rows under the old ones, same puzzle (carry: like GUESS_SCORED)
  | { type: 'GAVE_UP'; answer: Ship[] }   // practice only: end the game and show the fleet
  | { type: 'REVEAL' }                     // after a loss: lift the fog and show the fleet
  | { type: 'TOGGLE_OUT'; ship: Ship; greyed?: boolean } // long press on a ship button: grey it out, or (if greyed now, by hand or by flags) back in
  | { type: 'NOTE'; row: number; spot: number } // flag a ship in a finished row: next flag in the cycle
  | { type: 'FILL_ROW'; row: (Ship | null)[] } // Mentor: a helper's pick, or the row from before it (spyglass spots stay)
  | { type: 'MENTOR_USED' } // Practice: Mentor was on during this game, so a win keeps no find (docs/MENTOR-PLAN.md)
  | { type: 'FLAG_FILL'; row: number; spot: number } // a ● flag that's still up puts its ship in the same, empty spot of the row being built
  | { type: 'MOVE_SHIP'; from: number; to: number } // drag a ship in the current row: swaps with whatever is there
  | { type: 'SPYGLASS'; spot: number; ship: Ship; cost: number } // lock a right-spot ship in place
  | { type: 'LOAD'; state: GameState };

function emptyRow(slots: number): (Ship | null)[] {
  return new Array<Ship | null>(slots).fill(null);
}

// A new row: empty, except for ships the spyglass locked in place.
function startRow(state: GameState): (Ship | null)[] {
  return emptyRow(slotsOf(state)).map((_, i) => state.locked?.[i] ?? null);
}
const isLocked = (state: GameState, slot: number) => state.locked?.[slot] != null;

// setup: a practice game's marks and spots (rules/practice.ts); left out, the mode's own.
export function newGame(dateKey: string, mode: Mode, ruledOut: Ship[] = [], setup?: PracticeSetup): GameState {
  const slots = setup?.slots ?? MODES[mode].slots;
  return {
    dateKey, mode,
    ...(setup ? { slots } : {}),
    guesses: [], feedback: [],
    current: emptyRow(slots),
    cursor: null,
    ruledOut: [...ruledOut], hintsUsed: 0,
    status: 'playing', answer: null,
    rounds: 1, earlierGuesses: 0,
    perSpot: setup?.perSpot ?? MODES[mode].perSpot,
    revealed: false,
    locked: emptyRow(slots),
    spyglasses: 0, spyglassPoints: 0,
    notes: {},
    markedOut: [],
  };
}

// True when every slot in the current row has a ship, so Log guess can light up.
export function canLogGuess(state: GameState): boolean {
  return state.status === 'playing' && state.current.every((s) => s !== null);
}

// True when the filled-in row is exactly a row already logged in this round.
export function alreadyGuessed(state: GameState): boolean {
  return state.guesses.some((row) => row.every((ship, i) => ship === state.current[i]));
}

// Every guess made on this puzzle, counting the rounds before a Replay.
export function totalGuesses(state: GameState): number {
  return state.earlierGuesses + state.guesses.length;
}

export function reducer(state: GameState, action: Action): GameState {
  if (action.type === 'LOAD') return action.state;

  // Replay: same puzzle, clean board. Works mid-game and after the game is over.
  // Hints stay, and the guesses already made still count toward the total.
  if (action.type === 'REPLAY') {
    return {
      ...state,
      guesses: [], feedback: [],
      current: startRow(state), // spyglass locks stay, like hints
      cursor: null,
      status: 'playing', answer: null,
      rounds: state.rounds + 1,
      earlierGuesses: totalGuesses(state),
      revealed: false,
      notes: {}, // a new round starts with a clean board
      hintLog: state.hintLog?.map((h) => ({ ...h, row: 0 })), // hints carry into the new round, known from its start
      markedOut: [], markedIn: [], // ...and a clean tray (Lookout's ruled-out ships stay: they were paid for)
      tries: [],
    };
  }

  // Keep trying: only after a loss with the fleet still hidden. Every guess and note flag stays,
  // and 10 new rows open under them. The result already saved for the day doesn't change.
  if (action.type === 'KEEP_TRYING') {
    if (state.status !== 'lost' || state.revealed) return state;
    // With "Carry correct ships to the next row" on, the first new row starts with the last row's right-spot ships, like any other row.
    const last = state.guesses.length - 1;
    const spots = state.feedback[last]?.spots;
    return {
      ...state,
      status: 'playing', answer: null,
      current: action.carry && spots
        ? state.guesses[last].map((ship, i) => (spots[i] === 'exact' || isLocked(state, i) ? ship : null))
        : startRow(state),
      cursor: null,
      tries: [...(state.tries ?? []), state.guesses.length],
    };
  }

  // Only once the game is over: the fleet is shown.
  if (action.type === 'REVEAL') return state.status === 'playing' ? state : { ...state, revealed: true };

  if (state.status !== 'playing') return state; // the board is frozen once the game is over

  if (action.type === 'GAVE_UP') return { ...state, status: 'lost', answer: action.answer, cursor: null, revealed: true };

  switch (action.type) {
    case 'PICK_SHIP': {
      // A ship the Lookout ruled out can still be played: a ship known to be out is a useful filler that rules others out.
      // The ship drops into the chosen spot, or the first empty one.
      const slot = state.cursor ?? state.current.indexOf(null);
      if (slot === -1) return state; // the row is full
      if (isLocked(state, slot)) return state; // a spyglass ship can't be replaced
      const current = [...state.current];
      current[slot] = action.ship;
      if (action.advance && state.cursor !== null) {
        // Keyboard, with a spot chosen by the arrows: move on to the next spot to the right (skipping spyglass ships).
        for (let i = slot + 1; i < current.length; i++) if (!isLocked(state, i)) return { ...state, current, cursor: i };
      }
      return { ...state, current, cursor: null };
    }

    case 'TAP_SLOT': {
      const { slot } = action;
      if (isLocked(state, slot)) return state; // spyglass ships stay put
      // Tapping the chosen spot again lets go of it.
      if (state.cursor === slot) return { ...state, cursor: null };
      // Tapping a ship takes it off the board; the next ship picked goes in its place.
      // Tapping an empty spot just chooses it.
      const current = [...state.current];
      current[slot] = null;
      return { ...state, current, cursor: slot };
    }

    case 'MOVE_CURSOR': {
      const n = state.current.length;
      const empty = state.current.indexOf(null);
      // Start from the highlighted spot: the chosen one, or else the next empty one. A full row starts from its edge.
      const at = state.cursor ?? (empty !== -1 ? empty : action.by === 1 ? -1 : n);
      for (let i = at + action.by; i >= 0 && i < n; i += action.by) {
        if (!isLocked(state, i)) return { ...state, cursor: i };
      }
      return state;
    }

    case 'BACKSPACE': {
      if (state.cursor !== null) {
        if (isLocked(state, state.cursor)) return state;
        const current = [...state.current];
        current[state.cursor] = null;
        return { ...state, current };
      }
      for (let i = state.current.length - 1; i >= 0; i--) {
        if (state.current[i] === null || isLocked(state, i)) continue;
        const current = [...state.current];
        current[i] = null;
        return { ...state, current, cursor: null };
      }
      return state;
    }

    case 'TOGGLE_OUT': {
      const marked = state.markedOut ?? [];
      const kept = state.markedIn ?? [];
      const greyed = action.greyed ?? marked.includes(action.ship);
      return greyed
        ? { ...state, markedOut: marked.filter((s) => s !== action.ship), markedIn: [...kept.filter((s) => s !== action.ship), action.ship] }
        : { ...state, markedOut: [...marked.filter((s) => s !== action.ship), action.ship], markedIn: kept.filter((s) => s !== action.ship) };
    }

    case 'NOTE': {
      if (action.row >= state.guesses.length) return state; // finished rows only
      const key = `${action.row}:${action.spot}`;
      const notes = { ...(state.notes ?? {}) };
      // A moved flag goes on to ○, the way ● does: cycling it off and back to ● starts it fresh.
      const at = notes[key] === 'moved' ? NOTE_CYCLE.indexOf('exact') : NOTE_CYCLE.indexOf(notes[key]);
      const next = NOTE_CYCLE[(at + 1) % NOTE_CYCLE.length];
      if (next) notes[key] = next; else delete notes[key];
      return { ...state, notes };
    }

    case 'FILL_ROW':
      if (state.status !== 'playing') return state;
      return { ...state, current: state.current.map((ship, i) => (isLocked(state, i) ? ship : action.row[i] ?? null)), cursor: null };

    case 'MENTOR_USED':
      // Once set it stays set: turning Mentor off before the last row doesn't bring the find back.
      return isPractice(state.mode) && state.status === 'playing' && !state.mentored ? { ...state, mentored: true } : state;

    case 'FLAG_FILL': {
      // Only when the flag is still ● (tapping on to the next flag in the meantime cancels it), the spot is empty,
      // and the ship can still be played.
      const ship = state.guesses[action.row]?.[action.spot];
      if (state.status !== 'playing' || state.notes?.[`${action.row}:${action.spot}`] !== 'exact' || ship == null) return state;
      if (state.current[action.spot] !== null || isLocked(state, action.spot) || state.ruledOut.includes(ship)) return state;
      const current = [...state.current];
      current[action.spot] = ship;
      return { ...state, current };
    }

    case 'MOVE_SHIP': {
      const { from, to } = action;
      if (from === to || isLocked(state, from) || isLocked(state, to) || state.current[from] === null) return state;
      const current = [...state.current];
      [current[from], current[to]] = [current[to], current[from]]; // an empty spot just takes the ship
      return { ...state, current, cursor: null };
    }

    case 'CLEAR_ROW':
      return { ...state, current: startRow(state), cursor: null };

    case 'GUESS_SCORED': {
      const notes = movedFlags(state.notes ?? {}, state.guesses, action.guess);
      const carried = action.carry && action.feedback.spots
        ? action.guess.map((ship, i) => (action.feedback.spots![i] === 'exact' || isLocked(state, i) ? ship : null))
        : startRow(state);
      return {
        ...state,
        guesses: [...state.guesses, action.guess],
        feedback: [...state.feedback, action.feedback],
        notes,
        current: action.flagFill && action.status === 'playing' ? fillFromFlags(carried, notes, state.guesses, state.ruledOut) : carried,
        cursor: null,
        status: action.status,
        answer: action.answer,
      };
    }

    case 'SPYGLASS': {
      if (isLocked(state, action.spot)) return state;
      const locked = [...(state.locked ?? emptyRow(slotsOf(state)))];
      locked[action.spot] = action.ship;
      const current = [...state.current];
      current[action.spot] = action.ship;
      return {
        ...state, locked, current, cursor: null,
        spyglasses: (state.spyglasses ?? 0) + 1,
        hintLog: [...(state.hintLog ?? []), { kind: 'pinned', spot: action.spot, ship: action.ship, row: state.guesses.length }],
        spyglassPoints: (state.spyglassPoints ?? 0) + action.cost,
      };
    }

    case 'HINT_GIVEN': {
      if (state.ruledOut.includes(action.ship)) return state;
      return {
        ...state,
        ruledOut: [...state.ruledOut, action.ship],
        hintsUsed: state.hintsUsed + 1,
        hintLog: [...(state.hintLog ?? []), { kind: 'out', ship: action.ship, row: state.guesses.length }],
        // Take the ruled-out ship off the current row.
        current: state.current.map((s) => (s === action.ship ? null : s)),
        cursor: null,
      };
    }
  }
}

// Which ships the player's ✕ flags rule out. A ship is out only when, in some finished row, every one of it in
// that row has a ✕ (✕ on two of three coral yachts means "only one coral", so coral stays). Any ● or ○ on a
// ship, in any row, means it's in the fleet, so its ✕ flags never grey it.
// Ships in a row that found nothing (no anchors at all): none of them is in the fleet. The tray greys them, still
// pickable, the way a ✕ flag does (screens/game/hooks/useGreyedShips.ts).
export function noMatchShips(state: Pick<GameState, 'guesses' | 'feedback'>): Ship[] {
  const out = new Set<Ship>();
  state.guesses.forEach((guess, row) => {
    const f = state.feedback[row];
    if (f && f.exact + f.near === 0) guess.forEach((ship) => out.add(ship));
  });
  return [...out];
}

// A ● flag turns steel blue (moved) for good when a row logged after it doesn't have its ship in that spot.
export function movedFlags(notes: Record<string, NoteFlag>, guesses: Ship[][], logged: Ship[]): Record<string, NoteFlag> {
  const out = { ...notes };
  for (const [key, flag] of Object.entries(notes)) {
    if (flag !== 'exact') continue;
    const [row, spot] = key.split(':').map(Number);
    if (logged[spot] !== guesses[row]?.[spot]) out[key] = 'moved';
  }
  return out;
}

// Each new row starts with the ships of the ● flags still up, in their spots: only empty spots, and only ships that
// can still be played. A steel-blue (moved) flag doesn't fill; taking a flag down stops it, and leaves placed ships.
export function fillFromFlags(row: (Ship | null)[], notes: Record<string, NoteFlag>, guesses: Ship[][], ruledOut: Ship[]): (Ship | null)[] {
  const out = [...row];
  for (const [key, flag] of Object.entries(notes)) {
    if (flag !== 'exact') continue;
    const [r, spot] = key.split(':').map(Number);
    const ship = guesses[r]?.[spot];
    if (ship != null && out[spot] === null && !ruledOut.includes(ship)) out[spot] = ship;
  }
  return out;
}

export function flaggedOut(state: Pick<GameState, 'guesses' | 'notes'>): Ship[] {
  const notes = state.notes ?? {};
  const inFleet = new Set<Ship>();
  for (const [key, flag] of Object.entries(notes)) {
    const [row, spot] = key.split(':').map(Number);
    const ship = state.guesses[row]?.[spot];
    if (ship != null && (flag === 'exact' || flag === 'moved' || flag === 'near')) inFleet.add(ship);
  }
  const out = new Set<Ship>();
  state.guesses.forEach((guess, row) => {
    const seen = new Map<Ship, boolean>(); // ship -> every one in this row has a ✕
    guess.forEach((ship, spot) => seen.set(ship, (seen.get(ship) ?? true) && notes[`${row}:${spot}`] === 'no'));
    for (const [ship, allX] of seen) if (allX && !inFleet.has(ship)) out.add(ship);
  });
  return [...out].sort((a, b) => a - b);
}
