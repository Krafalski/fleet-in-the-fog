// Practice's sizes (docs/PRACTICE-SPOTS-PLAN.md). A practice game picks its marks (under each ship, or
// totals only) and its number of spots; "Play Bay" and "Play Open Sea" set both in one tap, like the daily games.
// The daily games never use any of this: their sizes stay in MODES (rules/game.ts).
import { MODES } from './game';
import { addDays } from './dates';
import type { BaseMode } from '../model/ids';

export type PracticeSetup = { perSpot: boolean; slots: number };

// The presets, taken from the daily games themselves, so they can never drift apart.
export const PRACTICE_PRESETS: Record<BaseMode, PracticeSetup> = {
  easy: { perSpot: MODES.easy.perSpot, slots: MODES.easy.slots },
  hard: { perSpot: MODES.hard.perSpot, slots: MODES.hard.slots },
};

// A first practice starts as the Open Sea, the game people most want to get better at; after that, a new game uses the
// last setup played (docs/PRACTICE-ONE-SAVE-PLAN.md).
export const PRACTICE_START: PracticeSetup = PRACTICE_PRESETS.hard;

// A finished practice game stays on screen until the midnight after the day it ended (finish Monday night: still there
// all Tuesday; from Wednesday, a new board). A game in progress waits however long.
export const practiceKept = (endedOn: string, today: string): boolean => today <= addDays(endedOn, 1);

// The spots each kind of marks offers. With totals only, past 6 the fleets run into the millions (5 spots: 7,776;
// 6: 46,656; 8: 1.7 million), so 7 and 8 aren't offered at all.
export const PRACTICE_SPOTS = { perSpot: [4, 5, 6, 7, 8], totals: [4, 5, 6] } as const;
export const spotsFor = (perSpot: boolean): readonly number[] => (perSpot ? PRACTICE_SPOTS.perSpot : PRACTICE_SPOTS.totals);

// Guesses: marks under each ship, one more than the spots, like the Bay (5 at 4 spots), up to 8 (8 at 7 and 8);
// totals, two a spot, like the Open Sea (8 at 4, 10 at 5, 12 at 6).
export const PRACTICE_MAX_ROWS = 8;
export function practiceGuesses({ perSpot, slots }: PracticeSetup): number {
  return perSpot ? Math.min(slots + 1, PRACTICE_MAX_ROWS) : slots * 2;
}

// Which preset a setup is, if it's one of them (it lights up that button).
export function presetOf(setup: PracticeSetup): BaseMode | null {
  const match = (Object.keys(PRACTICE_PRESETS) as BaseMode[])
    .find((m) => PRACTICE_PRESETS[m].perSpot === setup.perSpot && PRACTICE_PRESETS[m].slots === setup.slots);
  return match ?? null;
}

// Changing the marks keeps the spots when they're still offered, or else the most there are (8 → 6 with totals).
export function withMarks(setup: PracticeSetup, perSpot: boolean): PracticeSetup {
  const spots = spotsFor(perSpot);
  return { perSpot, slots: spots.includes(setup.slots) ? setup.slots : spots[spots.length - 1] };
}

// A Mentor game brings no practice animals or urchins (docs/MENTOR-PLAN.md); Rare sightings and the practice chest
// say so with this line.
export const MENTOR_NO_ANIMALS = "Animals don't appear in games played with Mentor on.";

// What Mentor says on a win in its place: one line per game, picked by the guess count, so it changes from game to game.
export const MENTOR_WINS = [
  'Good job!',
  'Nicely reasoned.',
  'Every clue counted.',
  'That was careful work.',
  'You read the fog well.',
  'Well found!',
];
export const mentorWin = (guesses: number) => MENTOR_WINS[guesses % MENTOR_WINS.length];
