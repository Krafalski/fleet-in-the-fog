// Worked-out views: built from a player's saved records each time they're needed, never saved themselves.
// Types only. See docs/DATA-MODEL.md, Part 3 (E).
import type { BaseMode, ExtraKind, Ship, Status } from './ids';
import type { Feedback } from './game';
import type { BoatLook, Ladder, Wins } from './fleet';
import type { RepairStock } from './player';

// albatross: set when this guess was an albatross; the number is how many the player has sighted, this one included.
// In Practice an albatross is just for fun: albatross is 0 (shown, never counted).
// lobster: set when that albatross was the game's very first guess (red in the Bay, blue in the Open Sea); how many of that color.
export type GuessResult = { feedback: Feedback; status: Status; answer: Ship[] | null; albatross?: number; lobster?: number };

export type Progress = {
  streak: number;
  bestStreak: number;                  // the longest streak ever (bragging rights)
  badges: Record<string, string>;      // badge kind -> day first earned
  // Each boat's looks (Bay / Open Sea, year 1 / year 2), keyed 'canoe:sea' -> the day it was earned.
  looksEarned: Record<string, string>;
  // The game result that earned each look ('2026-11-25:hard'), so a results card only shows its own.
  looksEarnedBy: Record<string, string>;
  wins: Wins;                          // same-day daily wins, forever: { bay: 25, sea: 5 }
  cups: Record<string, { on: string; by: string }>; // the year's cups won: 'bay:1' -> the day and the game (rules/cups.ts)
  albatross: string | null;            // the day the albatross was first sighted, or null
  albatrossCount: number;              // how many albatrosses the player has sighted
  nautilus: string | null;             // the puzzle day of the first nautilus (same score in the Bay and the Open Sea), or null
  nautilusCount: number;               // how many the player has sighted
  compass: string | null;              // the day the compass was found (by reading "How to build your fleet"), or null
  silverCompass: string | null;        // the day the silver compass was found (by reading How to play), or null
  crab: string | null;                 // the puzzle day of the first crab (Bay took more guesses than the Open Sea), or null
  crabCount: number;
  hermit: string | null;               // the day of the first hermit crab (a win after Keep trying), or null
  hermitCount: number;
  // The rest of the sea's special sightings: when first seen (null = not yet) and how many.
  // barnacle, starfish and sanddollar are one-time; the lobsters and walruses count up.
  extras: Record<ExtraKind, { first: string | null; count: number }>;
  goldenSpyglasses: number;            // golden (free) spyglasses ready to use
  looks: Record<string, BoatLook>;     // badge kind -> the colorway the player chose to show
  repairs: RepairStock;                // streak repairs the player has, ready to use
  nextRepairIn: number | null;         // days of play until the next repair is earned (null: no more are coming)
  repairFound: boolean;                // the player has had a streak repair at least once (it's no longer 'still to find')
  repairsDone: boolean;                // the streak months are over: repairs retired (leftovers became golden Spyglasses)
  repairOffer: RepairOffer | null;     // set when a broken streak can be mended right now
  ladder: Ladder;                      // where the player stands on the boat ladder (rules/badges.ts), for the boat cards
  visitors?: Record<string, string | null>; // weekday visitor -> the day first seen (null: not yet); rules/sightings.ts
};

// A streak that can be mended: how many days were missed, what it costs, and the streak the player gets back.
export type RepairOffer = { missedDays: number; cost: RepairStock; streakAfter: number };

// nautilus: set when this win matched the other game's score on the same puzzle day; how many the player has sighted.
// crab: set when this win finished a day where the Bay took more guesses than the Open Sea; how many sighted.
// hermit: set when this was a win after Keep trying; how many sighted.
// barnacle / starfish / sanddollar: true when this game earned that one-time sighting.
// walrus: set when this was a win on the very last row of the first try; how many of that walrus (Bay grey, Open Sea pink).
// Right after a streak repair: the streak it was mended to, and any boats that earned (a mended streak can reach one).
export type RepairDone = { streak: number; boats: string[] };

export type Outcome = {
  streak: number; newBadges: string[]; nautilus?: number; crab?: number; hermit?: number;
  barnacle?: boolean; starfish?: boolean; sanddollar?: boolean; walrus?: number;
  buttercup?: number; // a daily loss: the buttercup urchin came (how many now)
};

// Numbers for the fleet screen. Averages count solved puzzles only; null = nothing to average yet.
export type Stats = {
  // average = guesses, hints = hints used, score = guesses + hints; each averaged per solved puzzle.
  // played: finished games (won + lost), for the Safe passage rate. Optional so older servers still fit.
  you: Record<BaseMode, { average: number | null; hints: number | null; score: number | null; solved: number; played?: number }>;
  everyone: Record<BaseMode, number | null>; // everyone's average score
  // sightings.easy[3] = how many Bay puzzles were won with a score of 3. The top spot (rules/sightings.ts: topScore)
  // also holds every score above it.
  sightings: Record<BaseMode, Record<number, number>>;
};

// What the spyglass would do right now, without using it.
// available = there is a right-spot ship to show. golden = the next one is free (+0); otherwise it adds SPYGLASS_COST.
// nextBoat: the next streak boat (which brings more golden ones) and how many days of streak away it is.
export type SpyglassCheck = { allowed: boolean; available: boolean; golden: boolean; goldenLeft: number; nextBoat: { name: string; days: number } | null };

export type SpyglassUse = { spot: number; ship: Ship; cost: number; golden: boolean };
