// The small ids and names every kind of data is built from. Types only. See docs/DATA-MODEL.md, Part 2.

// ---------- ids (each has exactly one format) ----------

// A puzzle day, 'YYYY-MM-DD' (e.g. '2026-11-30'). A new day starts at NEW_GAME_TIME in NEW_GAME_ZONE.
export type DateKey = string;
// One daily game, '<DateKey>:<DailyMode>' (e.g. '2026-11-30:hard').
export type GameKey = string;
// One look of one boat, '<BadgeKind>:<StepLook>' (e.g. 'canoe:sea').
export type StepKey = string;

// ---------- the games ----------

// The two daily puzzles, named for their difficulty (players see "Bay" and "Open Sea").
// The daily games: the Bay ('easy') and the Open Sea ('hard'), and, on the web, a second board of each at noon
// (docs/TWO-BOARDS-PLAN.md). BaseMode is the game itself, whichever board.
export type BaseMode = 'easy' | 'hard';
export type DailyMode = BaseMode | 'easy-noon' | 'hard-noon';
// Practice comes in both sizes; it's never recorded.
// Practice is one mode: its marks and spots live in the game itself (GameState.perSpot, slots).
export type PracticeMode = 'practice';
export type Mode = DailyMode | PracticeMode;
// The same two games, for boats and wins: every boat has a Bay look and an Open Sea look (see rules/badges.ts).
export type Track = 'bay' | 'sea';

export type Status = 'playing' | 'won' | 'lost';
// One spot's mark: right ship, right spot / right ship, wrong spot / not in the fleet.
export type Spot = 'exact' | 'near' | 'miss';

// ---------- things with names ----------

// A ship is a number 0-5: numbers are what get stored and compared; they only turn into pictures when drawn.
// 0 fisher, 1 junk, 2 mailboat, 3 schooner, 4 tug, 5 yacht (SHIP_KINDS in rules/ships.ts).
export type Ship = number;
// The six ships, by name: for drawing and words.
export type ShipKind = 'fisher' | 'junk' | 'mailboat' | 'schooner' | 'tug' | 'yacht';

// Every boat in the fleet (rules/badges.ts), including the ghost ship.
export type BadgeKind = 'paper' | 'rowboat' | 'canoe' | 'raft' | 'gondola' | 'houseboat' | 'ferry' | 'lightship' | 'paddle' | 'cargo' | 'longship' | 'pirate' | 'icebreaker' | 'submarine' | 'tallship' | 'liner' | 'galleon' | 'ghost' | 'kayak' | 'outrigger' | 'catamaran';

// Every sea creature: the ladder of score sightings, the rare ones, and a few spares (rules/creatures.ts).
export type CreatureKind = 'seal' | 'dolphin' | 'shark' | 'whale' | 'manta' | 'octopus' | 'nautilus' | 'squid' | 'beluga' | 'nessie' | 'turtle' | 'medic' | 'crab' | 'hermit' | 'barnacle' | 'starfish' | 'sanddollar' | 'lobster' | 'bluelobster' | 'walrus' | 'pinkwalrus' | 'seahorse'
  // The second wave (rules/sightings.ts):
  | 'babyturtle' | 'sailfish' | 'narwhal' | 'jellyfish' | 'dumbo' | 'anglerfish' | 'sunfish' | 'seadragon' | 'whaleshark' | 'humpback' | 'puffer'
  // Practice's unusual visitors, past the end of its ladders (rules/sightings.ts: PRACTICE_LADDERS).
  | 'urchin' | 'coralurchin'
  // The buttercup urchin, who comes with any daily loss (art/Urchins.tsx).
  | 'buttercupurchin'
  // The orca, who comes when an Open Sea win takes no more guesses than Knuth's own game (art/Orca.tsx).
  | 'orca';

// The newer rare sightings, saved together today (see docs/DATA-MODEL.md, Part 3, C4):
// the barnacle (lost the first Keep trying too, once), the starfish and sand dollar (5 Bay / 5 Open Sea wins from
// the Harbor log, once each), the lobsters (an albatross on the very first guess) and the walruses (a win on the
// very last row). Lobsters and walruses count up.
export type ExtraKind = 'barnacle' | 'starfish' | 'sanddollar' | 'lobster' | 'bluelobster' | 'walrus' | 'pinkwalrus' | 'urchin' | 'coralurchin' | 'buttercupurchin' | 'orca';

// Training's treasures, found by reviewing an Open Sea game (rules/treasures.ts) and kept in the chest (data/chest.ts).
// Append only (saves keep these names): 'pearl' and 'coral' are Knuth's, from before each helper had their own.
export const TREASURE_KINDS = ['pearl', 'coral', 'conch', 'glass', 'pearl-steady', 'coral-steady', 'pearl-explorer', 'coral-explorer'] as const;
export type Treasure = (typeof TREASURE_KINDS)[number];
