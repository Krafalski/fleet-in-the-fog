// What one player has done and owns. Types only. The v1 shapes (top) are what old saves hold, read once when a save is
// moved; the v2 shapes (bottom) are what the game uses now. See docs/DATA-MODEL.md, Part 3 (C) and Part 7.
import type { DailyMode, ExtraKind } from './ids';
import type { BoatLook } from './fleet';

// A pile of repairs: `ones` mend one day each, `threes` mend up to three.
export type RepairStock = { ones: number; threes: number };

// One finished puzzle.
export type DayResult = {
  dateKey: string;
  mode: DailyMode;
  status: 'won' | 'lost';
  guesses: number;  // every guess made, counting rounds before a Replay, so it can pass the limit
  rounds: number;   // 1 = solved on the first try; 2 or more = used Replay
  hints: number;
  playedOn: string; // the day it was actually played; only same-day plays count for streaks
  spyglasses?: number;     // spyglasses used (older saves have none)
  spyglassPoints?: number; // what they added to the score
};

export type RepairsUsed = { usedOnes: number; usedThrees: number; days: string[] }; // days = the missed days that were mended

export type SpyglassSaved = { added: number; used: { day: string; mode: DailyMode }[] };

// The "No match" banner plane flies for the first few no-match first guesses only, so it never gets old.
// Saved per device and per board (daily Bay, daily Open Sea, Practice with anchors under ships, Practice with totals),
// but the limit counts all boards together, so the plane card and the plane always agree.
// ?fresh clears it with everything else.
export type PlaneBoard = 'bay' | 'sea' | 'practice-bay' | 'practice-sea';

// The player's own choice from the plane card on the fleet screen: 'on' always flies, 'off' never does.
// No choice yet: it flies the first PLANE_FLIGHTS times in all, then stops by itself and the card shows Off.
export type PlaneChoice = 'on' | 'off';

// ---------- the save layout from v2 on (docs/DATA-MODEL.md, Part 6: one fact per key, written once) ----------

// Every rare sighting has the same shape: which game it happened in, and the day it happened.
// `game` is null only for sightings moved from an older save that didn't keep it.
export type SightingKind = 'albatross' | 'nautilus' | 'crab' | 'hermit' | ExtraKind;
export type Sighting = { game: string | null; on: string };
// One streak repair: the missed days it mended, what it cost, and when (null: moved from an older save).
export type RepairUse = { on: string | null; days: string[]; cost: RepairStock };
// One golden Spyglass spent.
export type GoldenUse = { on: string; game: string | null };
// Extras added by hand for testing (?add-repairs, ?add-golden-spyglass).
export type Added = { ones: number; threes: number; spyglasses: number };

// Everything one player has done and earned, read from their saved facts. Nothing in here is worked out:
// streaks, wins, boats due and stock left come from rules/progress.ts.
export type PlayerRecord = {
  results: Record<string, DayResult>;               // GameKey -> the result that counts
  boats: Record<string, string>;                    // badge kind -> the day the boat came
  looks: Record<string, { on: string; by: string }>; // StepKey -> the day the look was earned, and the game that did it ('' = none)
  admiral: string | null;                           // the day the Fleet Admiral cup was earned (retired for the year cups)
  cups: Record<string, { on: string; by: string }>; // the year's cups: 'bay:1' at 365 Bay wins, 'sea:2' at 730 (rules/cups.ts)
  sightings: Record<SightingKind, Sighting[]>;
  repairs: RepairUse[];
  golden: GoldenUse[];
  finds: { gold: string | null; silver: string | null }; // the compasses
  sailsIn: Record<string, BoatLook>;                // badge kind -> the look the player chose (a setting, not a fact)
  added: Added;
};
