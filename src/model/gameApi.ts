// The contract between the game and "the outside" (the local version in data/api.ts, the Reddit version on Devvit):
// every load, save and check goes through these. Types only.
import type { DailyMode, Mode, Ship } from './ids';
import type { GameState } from './game';
import type { BoatLook } from './fleet';
import type { DayResult, Sighting, SightingKind } from './player';
import type { DayStats } from './community';
import type { GuessResult, Outcome, Progress, SpyglassCheck, SpyglassUse, Stats } from './views';

export type GameApi = {
  // The player's saved game for this day and mode, or a fresh one.
  // For practice, dateKey is ignored: it returns the practice game in progress, or a new random one.
  loadGame(dateKey: string, mode: Mode): Promise<GameState>;
  // Optional: the saved game right away, with no waiting. A local store can do this; a server can't,
  // so GameScreen falls back to a fresh board until loadGame answers.
  peekGame?(dateKey: string, mode: Mode): GameState;
  // Call after every change so the player can leave and come back.
  saveGame(state: GameState): Promise<void>;
  // Score one guess. `answer` is only sent once the game is over.
  submitGuess(state: GameState, guess: Ship[]): Promise<GuessResult>;
  // Which ship to grey out, or null if there is nothing left to rule out.
  askHint(state: GameState): Promise<Ship | null>;
  // Whether the spyglass can be used now, and what it would cost. Changes nothing.
  checkSpyglass(state: GameState): Promise<SpyglassCheck>;
  // Use one: which spot and ship to lock, and what it cost. Uses up a golden one when there is one (daily games only).
  useSpyglass(state: GameState, today: string): Promise<SpyglassUse | null>;
  // Practice only: the answer, for Give up.
  revealAnswer(state: GameState): Promise<Ship[]>;
  // Call once when a game ends. Saves the result and hands out any new badge boats.
  recordResult(state: GameState, today: string): Promise<Outcome>;
  // Finished puzzles for these days, for the harbor log.
  loadResults(dateKeys: string[], mode: DailyMode): Promise<Record<string, DayResult | undefined>>;
  // Both modes' results for one day, for the end-of-game panel.
  loadDay(dateKey: string): Promise<Record<DailyMode, DayResult | undefined>>;
  // The oldest past day this mode hasn't been finished on (from launch day up to yesterday), or null.
  nextUnplayed(mode: DailyMode, today: string): Promise<string | null>;
  // Averages and creature sightings, for the fleet screen.
  loadStats(): Promise<Stats>;
  // Streak and badge boats, for the fleet screen.
  loadProgress(today: string): Promise<Progress>;
  // Spend repairs on the offer in loadProgress. Does nothing if there is no offer.
  useRepair(today: string): Promise<Outcome>;
  // Remember which colorway the player wants a boat shown in.
  saveBoatLook(kind: string, look: BoatLook): Promise<void>;
  // The compass: found once, by keeping "How to build your fleet" open for a few seconds. True the first time.
  findCompass(today: string, metal?: 'gold' | 'silver'): Promise<boolean>; // gold: How to build your fleet; silver: How to play
  hasCompass?(metal: 'gold' | 'silver'): boolean; // synchronous check, so a rules card knows on its first draw
  // What the harbor scene needs beyond progress (rules/harbor.ts): the sightings, whether a streak repair was used
  // today, and the past days won in this game from the Harbor log. Optional: older apis have no harbor.
  loadHarborFacts?(mode: DailyMode, today: string): Promise<HarborExtras>;
  // The orca, seen in the harbor: an Open Sea win in no more guesses than Knuth's own game (rules/harbor.ts). Saved
  // once a game, for Your fleet's Rare sightings. Optional, like the harbor.
  sightOrca?(state: GameState, today: string): Promise<void>;
  // Testing only (?seed=): hand out the boats the seeded days have reached. The local version only.
  devAwardDue?(today: string): void;
  // Everyone's average for a day. Needs the server; the local version has nothing to offer.
  loadDayStats(dateKey: string, mode: Mode): Promise<DayStats | null>;
  // Post the player's note as a Reddit comment. Needs the server.
  postComment(dateKey: string, text: string): Promise<void>;
  // Optional: save codes, a backup to copy and paste back (docs/SAVE-CODE.md). A version that saves on a server
  // leaves this out, and Settings then shows no save section.
  saveCodes?: SaveCodes;
};

export type SaveCodes = {
  make(today: string): string;   // this device's save, as a code
  check(text: string): SaveCheck; // a pasted code: what it holds, and how to load it, or what's wrong with it
};
// load replaces this device's progress with the pasted save (the caller reloads the page after).
export type SaveCheck = { summary: SaveSummary; load(today: string): void } | { problem: string };
export type SaveSummary = {
  games: number; won: number;
  firstDay: string | null; lastDay: string | null; // the first and last puzzle days with a result
  currentBoat: string | null;                      // the name of the newest boat earned
  baySightings: number; seaSightings: number;
};

export type HarborExtras = { sightings: Partial<Record<SightingKind, Sighting[]>>; repairedToday: boolean; logWins: number };
