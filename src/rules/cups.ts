// The year's cups (Karo, Dec 24; docs/mockups/year-win-mockup.html): one for each game, at a full year of daily wins
// in it. Silver for the Bay, gold for the Open Sea. At two years the same cup fills with treasure.
// The day a game wins its cup, its harbor plays the year-win scene; after that the cup rests on the sand.
import type { Track } from '../model/ids';

export type CupYear = 1 | 2;
export const CUP_YEARS: CupYear[] = [1, 2];
// Daily wins in a game (played on their own day, like the boats) that bring each year's cup.
export const CUP_WINS: Record<CupYear, number> = { 1: 365, 2: 730 };
export const CUP_METAL: Record<Track, 'silver' | 'gold'> = { bay: 'silver', sea: 'gold' };

// The saved key of a cup: 'bay:1', 'sea:2'.
export const cupKey = (track: Track, year: CupYear) => `${track}:${year}`;

export type CupWon = { on: string; by: string }; // the day, and the game that won it ('' when caught up later)

// A game's newest cup: which year, and when and by which game it was won (null: none yet).
export function cupOf(cups: Record<string, CupWon>, track: Track): (CupWon & { year: CupYear }) | null {
  for (const year of [...CUP_YEARS].reverse()) {
    const won = cups[cupKey(track, year)];
    if (won) return { ...won, year };
  }
  return null;
}
