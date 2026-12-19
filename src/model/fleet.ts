// The boats: the fixed facts about each boat and its looks, and the wins that earn them. Types only.
// See docs/DATA-MODEL.md, Part 3 (A, C3).
import type { Track } from './ids';

export type Badge = {
  kind: string;        // matches a BadgeKind in Boat.tsx
  name: string;
  how: string;         // shown to the player
  days: number | null; // streak length that earns it; null = earned another way
  note: string;
};

export type StepLook = 'color' | 'sea' | 'gold' | 'jewel';

export type Wins = Record<Track, number>;

// One look of one boat: what it takes, and the key it's saved under.
export type Step = { kind: string; name: string; track: Track; year: 1 | 2; look: StepLook; need: number };

// 'night' is the ghost ship's Open Sea look: black sails, white eyes, a charcoal hull.
// The four looks a streak boat can be earned in: 'color' (Bay, year 1), 'sea' (Open Sea, year 1: inverse colors),
// 'gold' (Bay, year 2) and 'jewel' (Open Sea, year 2: each boat its own gem). 'year2' / 'year3' are older
// saved names ('year2' was the inverse colors, so it now shows as 'sea').
export type BoatLook = 'color' | 'locked' | 'sea' | 'gold' | 'jewel' | 'year2' | 'year3' | 'night';

// Where a player stands on the ladder: what the rules need to know, worked out from the saved facts (rules/progress.ts: ladderOf).
export type Ladder = {
  wins: Wins;                          // daily wins in each game, forever
  streak: number;                      // days in a row, now
  daysPlayed: number;                  // days with a puzzle finished on its own day, win or lose
  earned: Record<string, unknown>;     // looks already earned (stepKey -> anything)
  base: Wins;                          // daily wins in each game when its newest look arrived (0 before the first)
};
