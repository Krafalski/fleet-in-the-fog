# Fleet in the Fog: data model (guide map)

A map of every kind of data in the game: what it is, who owns it, where it lives, and its type.
Written Dec 6, 2026, from the code as it is today. **Nothing in the code has changed yet.** Part 4 lists what
doesn't line up; Part 5 is the proposed clean model to move toward, one step at a time.

---

## Part 1. The six kinds of data

| # | Kind | What it is | Same for everyone? | Saved? | Lives in |
|---|---|---|---|---|---|
| A | **Game definitions** | The rules' fixed facts: ships, modes, creatures, boats, sightings, repairs | yes | no (it's code) | `rules/` |
| B | **Puzzles** | Each day's hidden fleet, worked out from the date | yes | no (worked out) | `rules/game.ts` (server only, later) |
| C | **Player records** | What one player did and owns: games, results, boats, sightings, stores | no | **yes** | `data/api.ts` → localStorage (web), Redis (Devvit) |
| D | **Player settings** | How one player likes the game: harbor light, carry, descriptions, plane | no | yes | `data/prefs.ts`, part of `data/api.ts` |
| E | **Worked-out views** | Numbers built from C every time they're asked for: streak, wins, averages, repair offer | no | **no** | `data/api.ts` (`loadProgress`, `loadStats`) |
| F | **Community numbers** | Everyone's results for a board: players, wins, average | yes | yes (server) | Devvit server only |

Not data in this sense: **screen state** (a pop-up is open, the end banner is showing). It lives in components and
hooks and is never saved.

The one rule that holds it together: **C and D are the only things saved per player. Everything in E is worked out
from C, and never saved.** (Part 4 lists the few places that break this today.)

---

## Part 2. The building blocks (ids and small types)

These names appear everywhere. Each has exactly one format.

| Name | Type | Format | Example | Notes |
|---|---|---|---|---|
| `DateKey` | `string` | `YYYY-MM-DD` | `2026-11-30` | A puzzle day. A new day starts at `NEW_GAME_TIME` in `NEW_GAME_ZONE` (midnight UTC). |
| `DailyMode` | `'easy' \| 'hard'` | | `'easy'` | Players see **Bay** and **Open Sea**. |
| `PracticeMode` | `'practice'` | | | One practice mode (Dec 25): a practice game carries its own marks and spots (see *Practice in one save*). |
| `Mode` | `DailyMode \| PracticeMode` | | | |
| `Track` | `'bay' \| 'sea'` | | `'sea'` | The same two games again, for boats and wins (see Part 4, #1). |
| `GameKey` | `string` | `${DateKey}:${DailyMode}` | `2026-11-30:hard` | One daily game. Used by results and by some sightings. |
| `Ship` | `number` | `0…5` | `1` | A ship's place in `SHIP_KINDS`. Saved games and answers use this. |
| `ShipKind` | string union | | `'junk'` | For drawing and names. `SHIP_KINDS[ship]` turns one into the other. |
| `StepKey` | `string` | `${BadgeKind}:${StepLook}` | `canoe:sea` | One look of one boat. |
| `Status` | `'playing' \| 'won' \| 'lost'` | | | |
| `Spot` | `'exact' \| 'near' \| 'miss'` | | | Right spot / wrong spot / not in the fleet. |
| `Feedback` | `{ exact: number; near: number; spots?: Spot[] }` | | | `spots` only where marks sit under each ship. |

---

## Part 3. Every kind of data, defined

### A. Game definitions (code, same for everyone)

| Thing | Type | Where | What it says |
|---|---|---|---|
| Ships | `SHIP_KINDS`, `SHIP_NAMES`, `SHIP_DISPLAY_ORDER` | `rules/ships.ts` | The six ships, their names, the order they're shown in. |
| Modes | `MODES: Record<Mode, { slots, ships, maxGuesses, perSpot, label }>` | `rules/game.ts` | Bay 4 spots / 6 rows; Open Sea 5 spots / 10 rows. |
| Launch | `LAUNCH_DATE` | `rules/game.ts` | `2026-11-06`: the Harbor log starts here. |
| Day rollover | `NEW_GAME_TIME`, `NEW_GAME_ZONE` | `data/config.ts` | When "today" changes. |
| Repeats | `MAX_REPEATS` | `data/config.ts` | How often one ship may appear in an answer (null = any). |
| Creatures | `CREATURE_NAMES`, `CREATURE_LADDER`, `creatureForScore()` | `rules/creatures.ts` | Which animal a winning score brings (1 = whale … 8+ = seahorse). |
| Boats | `BADGES: Badge[]` | `rules/badges.ts` | 21 boats: name, how it's earned, the streak days, a note. |
| Boat looks | `STEPS: Step[]`, `STREAK_MONTHS`, `STREAK_CAP`, `WINS_PER_BOAT`, `SEA_LAG`, `LAST_STREAK_BOAT` | `rules/badges.ts` | Each boat's 4 looks (Bay, Open Sea, gold, jewel), earned in order on the ladder (Dec 19): streak boats in the first 60 days played, then each 30 daily wins after the one before. |
| Rare sightings | `ExtraKind`, `EXTRA_CARDS`, plus albatross / nautilus / crab / hermit | `data/api.ts`, `screens/fleet/RareSightings.tsx` | What each one is and how to find it (see Part 4, #5). |
| Repairs | `REPAIR_DAYS`, `REPAIRS_UNTIL` | `rules/repairs.ts` | Days 4, 25 and 40, one day each; they retire after 60 days played, and every unused one becomes a golden Spyglass. |
| Spyglass | `SPYGLASS_COST`, `GOLDEN_PER_BOAT` | `rules/game.ts` | +2 when paid; 2 golden ones per new boat. |
| Keep trying | `KEEP_TRYING_ROWS` | `rules/reducer.ts` | 10 more rows. |
| Plane | `PLANE_FLIGHTS` | `data/api.ts` | It flies 3 times in all (every board together), then stops by itself and the card shows Off. |

### B. Puzzles (worked out, same for everyone)

```ts
type Puzzle = { code: Ship[]; ruledOut: Ship[] };       // the hidden fleet; ruledOut is unused today
puzzleForDate(dateKey: DateKey, mode: Mode): Puzzle     // a seeded random fleet: same date + mode = same fleet
```
On Devvit only the server may call it. Practice passes a made-up key (`practice-1763391234567`) for a new fleet.

### C. Player records (saved, one player)

#### C1. A game (in progress or finished)
One per daily game (`GameKey`), plus the one Practice game (see *Practice in one save*).
```ts
type GameState = {
  dateKey: DateKey;  mode: Mode;
  guesses: Ship[][];  feedback: Feedback[];        // logged rows; feedback[i] belongs to guesses[i]
  current: (Ship | null)[];  cursor: number | null; // the row being filled in
  status: Status;  answer: Ship[] | null;          // answer only once the game is over
  hintsUsed: number;  ruledOut: Ship[];            // Lookouts
  spyglasses: number;  spyglassPoints: number;  locked: (Ship | null)[];
  rounds: number;  earlierGuesses: number;         // Replay
  tries?: number[];                                // Keep trying: the row each new try starts on
  perSpot: boolean;  revealed: boolean;
  slots?: number;                                  // Practice: its own spots (4 to 8); daily games use their mode's
  endedOn?: DateKey;                               // Practice: the day it was finished
  notes: Record<string, NoteFlag>;                 // the player's flags, keyed "row:spot"
  markedOut: Ship[];  markedIn?: Ship[];           // long-press greying
};
```
Saved at `fog:game:<GameKey>` (daily) and `fog:practice` (Practice).

#### C2. A result (the Harbor log)
One per finished daily game: **the first finished try is the one that counts**, forever.
```ts
type DayResult = {
  dateKey: DateKey;  mode: DailyMode;
  status: 'won' | 'lost';
  guesses: number;   rounds: number;   hints: number;
  spyglasses?: number;  spyglassPoints?: number;
  playedOn: DateKey;     // the day it was played: only same-day games count for streaks and boats
};
```
Saved together at `fog:results` as `Record<GameKey, DayResult>`. The Harbor log, the streak, wins, averages and
sightings counts are all worked out from this one record.

#### C3. The fleet (boats)
| Record | Type | Saved at | Meaning |
|---|---|---|---|
| Boats earned | `Record<BadgeKind, DateKey>` | `fog:badges` | The day each boat first came. Includes the ghost ships (`ghost`, `ghostDark`). |
| Looks earned | `Record<StepKey, DateKey>` | `fog:boatLooks` | The day each look was earned. |
| Earned by | `Record<StepKey, GameKey>` | `fog:boatLooksBy` | The game that earned it (so a results card shows only its own). |
| Look chosen | `Record<BadgeKind, BoatLook>` | `fog:looks` | Which look each boat sails in. |
| Fleet Admiral | `DateKey \| null` | `fog:trophy` | The day the cup was earned. |

#### C4. Sightings (rare moments)
| Sighting | Saved at | Saved as | Each entry is |
|---|---|---|---|
| Albatross | `fog:albatrosses` | `DateKey[]` | the day it was **played** (repeats allowed) |
| Nautilus | `fog:nautilus` | `DateKey[]` | the **puzzle** day |
| Crab | `fog:crab` | `DateKey[]` | the **puzzle** day |
| Hermit crab | `fog:hermit` | `GameKey[]` | the **game** |
| Lobsters, walruses, barnacle, starfish, sand dollar | `fog:extras` | `Record<ExtraKind, GameKey[]>` | the **game** |

Animal sightings by score are **not saved**: they're counted from the results (C2).

#### C5. Ship's stores
```ts
type RepairsUsed = { usedOnes: number; usedThrees: number; days: DateKey[] }  // fog:repairs (days = the days mended)
type RepairsAdded = { ones: number; threes: number }                          // fog:repairs-added (testing only)
type SpyglassSaved = { added: number; used: { day: DateKey; mode: DailyMode }[] }  // fog:spyglass
```
Repairs **earned** and golden Spyglasses **left** are worked out (E), never saved.

#### C6. Finds
| Find | Saved at | Type |
|---|---|---|
| Gold compass (reading How to build your fleet) | `fog:compass` | `DateKey \| null` |
| Silver compass (reading Help) | `fog:compassSilver` | `DateKey \| null` |

### D. Player settings (saved, one player, this device)
```ts
type Prefs = {                     // fog:prefs
  look: 'light' | 'dark' | 'storm' | 'auto';   // Auto: daytime, or Storm when the device is dark
  carry: boolean;                  // keep right-spot ships for the next row
  descriptions: 'auto' | 'on' | 'off';  winsSeen: number;
  notesTip: boolean;               // the note-flag tip has been seen
  shareKeyFor: string;             // the board whose Copy result key stays shown
};
type PlaneChoice = 'on' | 'off';                                  // fog:planeChoice (no choice = automatic)
type PlaneFlights = Partial<Record<PlaneBoard, number>>;          // fog:planeFlights
```

### E. Worked-out views (never saved)
| View | Type | Built from | Used by |
|---|---|---|---|
| Streak | `number` | results (same-day wins) + repairs mended | results, fleet, spyglass note |
| Wins | `Wins = Record<Track, number>` | results (same-day wins) | boats, fleet |
| Repair stock, next repair, repair offer, repairs done | `RepairStock`, `number \| null`, `RepairOffer \| null`, `boolean` | results + repairs used/added | results, fleet |
| The ladder | `Ladder` (wins, streak, days played, looks earned, wins when the newest look came) | results + looks | boat cards (results, fleet) |
| Best streak | `number` | results + repairs mended | fleet |
| Golden Spyglasses left | `number` | boats earned + repairs left over at day 60 + spyglass saved | tray, fleet |
| Progress | `Progress` | all of C | results, fleet |
| Stats | `Stats` (averages, safe passage, sightings by score) | results | fleet |
| Outcome | `Outcome` (streak, new boats, rare sightings this game) | a game just recorded | results |
| Next unplayed day | `DateKey \| null` | results | results ("Next") |

### F. Community numbers (server only)
```ts
type DayStats = { average: number; players: number; won?: number };  // one board, everyone
```
The local version has nothing to offer (one player per browser); the Devvit server keeps these in Redis.

---

## Part 4. What doesn't line up (found while mapping)

**Names**
1. **Bay / Open Sea have three names in code:** `easy`/`hard` (modes), `bay`/`sea` (tracks), and "Bay"/"Open Sea" (players).
   One game, three spellings. Proposal: `bay` / `sea` everywhere in code, "Bay" / "Open Sea" for players.
2. **A ship is two things:** a number (`Ship`) in games and answers, a word (`ShipKind`) for drawing. Fine to keep
   (numbers are compact and saved games use them), but the conversion should live in one helper, not be written inline.
3. **"Hints" means two things:** `hintsUsed` counts Lookouts; in Stats, "hints" means Lookouts **plus** Spyglass points.
4. **The top score is written twice:** `MOST_GUESSES_TRACKED` (data/api) and `LADDER_TOP` (rules/creatures), both 8.

**Shapes**
5. **Sightings are saved five different ways** (Part 3, C4): some keys hold play days, some puzzle days, some games;
   the albatross can repeat, the rest can't; four have their own keys and seven share one. Each Progress field comes
   back in its own shape too (`albatross` + `albatrossCount`, `crab` + `crabCount`, `extras[k].first/count`).
6. **Settings are in two places:** `fog:prefs` holds most; the plane's choice and flights have their own keys in api.ts.
7. **Old saves are handled inline**, scattered through api.ts: `fog:albatross` (one day), `fog:years` / `fog:yearsOn`,
   the `year2` look, optional fields on GameState. There's no version number, so nothing says which shape a save has.
8. **Saved data is trusted as-is:** `read()` parses JSON and casts it to the type. A broken or hand-edited save
   isn't caught; TypeScript only checks our own code, not what comes out of storage.

**Rules for data**
9. **A load that writes:** `loadProgress()` hands out boat looks as it loads (a catch-up), so reading the fleet can
   change saved data.
10. **The rules know about testing:** `rules/game.ts` imports `testGame` and `trialAnswers` from `dev/flags`, so the pure
    rules depend on test switches.
11. **`Badge.kind` is a plain string**, so a typo in a boat's kind isn't caught. It should be `BadgeKind`.

---

## Part 5. The proposed clean model (where to move, step by step)

### 5.1 One home per kind of data
```
src/model/                       ← NEW: types only, no logic
  ids.ts          DateKey, GameKey, StepKey, Mode/Track names, Ship
  definitions.ts  the shapes of the fixed facts (Badge, Step, Creature, Sighting, ModeInfo)
  game.ts         GameState, Feedback, Spot, NoteFlag, Status
  player.ts       PlayerRecord: results, fleet, sightings, stores, finds (Part 3, C)
  settings.ts     Settings (Part 3, D)
  views.ts        Progress, Stats, Outcome, RepairOffer (Part 3, E)
  community.ts    DayStats (Part 3, F)
  validate.ts     checks for saved data (5.4)
```
`rules/` keeps the fixed facts and the logic; `data/` keeps loading and saving; both import their types from `model/`.

### 5.2 The player record, as one shape
```ts
type PlayerRecord = {
  version: 2;                                   // which shape this save has
  results: Record<GameKey, DayResult>;
  fleet: {
    boats: Partial<Record<BadgeKind, DateKey>>;
    looks: Partial<Record<StepKey, { on: DateKey; by: GameKey | null }>>;   // earned + earned-by, together
    sailsIn: Partial<Record<BadgeKind, BoatLook>>;
    admiral: DateKey | null;                    // retired Dec 24 (still read): the year's cups below
    cups: Partial<Record<CupKey, { on: DateKey; by: GameKey | '' }>>;  // 'bay:1' at 365 Bay wins, 'sea:2' at 730
  };
  sightings: Partial<Record<SightingKind, Sighting[]>>;   // every rare sighting, one shape
  stores: {
    repairs: { usedOnes: number; usedThrees: number; mended: DateKey[] };
    spyglasses: { used: { on: DateKey; game: GameKey }[] };
    added: { ones: number; threes: number; spyglasses: number };   // testing only
  };
  finds: { goldCompass: DateKey | null; silverCompass: DateKey | null };
};
type SightingKind = 'albatross' | 'nautilus' | 'crab' | 'hermit' | ExtraKind;   // ExtraKind includes the urchins: lavender and coral (practice), buttercup (a daily loss, once a game)
type Sighting = { game: GameKey | null; on: DateKey };   // which game, and the day it happened (null: a practice urchin,
                                                  // whose slot is the practice game's key, so it counts once a game)
```
Every sighting is saved the same way, so the fleet shows them all with one piece of code, and a count is just
`list.length`. Games in progress (C1) stay separate: they're big, and they change on every tap.

### 5.3 Settings, as one shape
```ts
type Settings = {
  version: 1;
  look: 'light' | 'dark' | 'auto';  carry: boolean;  practiceSetup: { perSpot: boolean; slots: number };
  descriptions: 'auto' | 'on' | 'off';  winsSeen: number;
  plane: { choice: 'on' | 'off' | null; flights: Partial<Record<PlaneBoard, number>> };
  seen: { notesTip: boolean; shareKeyFor: GameKey | null };
};
```

### 5.4 Checking saved data (type checking at the edge)
TypeScript checks our code, but not what comes back from localStorage or the server. Each load goes through a small
check in `model/validate.ts`:
- **Shape:** is it an object with the right fields and types? If not, fall back to an empty record and keep going
  (never crash the game over a bad save).
- **Version:** if `version` is missing or older, run the matching **migration** once (`fog:years`, `year2`,
  `fog:albatross`, the five sighting shapes → the one shape) and save the new version.
- **Ids:** `DateKey` and `GameKey` match their formats; kinds are known kinds.

Hand-written guards are enough for this size; a library like Zod is an option if it grows.

### 5.5 Order of work (each step: tests, the 64 checks, commit)
1. ✅ Add `model/` with today's types moved in, unchanged. (Types only: nothing behaves differently.)
   Done Dec 6, together with `model/validate.ts` (checks for today's saved shapes, not used by the game yet) and
   22 tests, including one that checks a real save made by playing the game.
2. Fix the small mismatches that don't touch saved data: `Badge.kind` → `BadgeKind`, one top-score constant,
   one ship-name helper, the rules no longer importing dev flags.
3. Add `validate.ts` checks for today's saved shapes, with tests.
4. **After judging (touches saved data and api.ts):** move to the single `PlayerRecord` and `Settings` shapes with a
   version and a one-time migration; make `loadProgress` read-only (award boats when a game is recorded instead).
5. **After judging:** rename `easy`/`hard` to `bay`/`sea` in code (a migration for saved keys and results).
6. Map the Devvit server's Redis keys onto the same model (needs the server code).

## Decided (Dec 6)
- **Keep `easy` / `hard` in code.** The code describes the difficulty, not the theme, so a future rename of the
  modes (or a new theme) doesn't touch saved data. Players still see Bay / Open Sea. (5.5 step 5 is dropped.)
- **Rare sightings: one shape.** Every sighting is saved as `{ game: GameKey, on: DateKey }`. Both are needed:
  `game` stops one game counting twice; `on` is the day it happened, which is what "first on …" shows.
  (Today the displayed date flips: the albatross shows the day played, the crab and nautilus the puzzle day.
  With both saved, every card shows the day it happened.)
- **Fix the saves:** versioned shapes, checks on load, one-time migration, tests. Streaks must survive bad or old saves.
- **Fix loading the fleet:** loading never writes; boats are handed out when a game is recorded.
- **Rules stop importing the test switches** (see below).
- Next: read the Devvit server code before building, since that's where real players' saves live.

### What "the rules import the test switches" means
`rules/` is meant to be the plain game: given a date, here's the fleet. Today `rules/game.ts` also checks the address
for `?test` and `?answer=` and changes the answer when they're there. It's safe (those only work on localhost, and
`?answer=` never saves), but it means the rules can't be trusted on their own, and the server and tests have to
know about the address bar. The fix: the rules always give the real fleet; the test switches swap it in one place
in `data/` (or `dev/`), outside the rules.

## Open questions for the designer
- Is the Devvit server's Redis data shaped like the local version (the same keys under a user id)? I don't have the
  server code here; Part 3 is mapped from the local version.
- Rename `easy`/`hard` to `bay`/`sea` in code (5.5, step 5)? It's the biggest naming fix, and it needs a migration.
- Should sightings remember both the game and the day (5.2)? Today some keep one, some the other.


---

## Part 6. Saves on Reddit (from `reddit-api.ts`, Dec 6)

### How it works today
- The Reddit version keeps **the same keys** as the local one (`fog:results`, `fog:badges`, …). The server is a plain
  key → text store per player: `GET /api/save` returns all of a player's keys at once; `POST /api/save` writes one key.
- The game loads everything once at start. If that load fails, it keeps playing but **stops saving** for the session,
  so a blank board can never overwrite real saves. (Good.)
- Saves are sent one at a time, in order. A failed save is dropped silently (`.catch(() => {})`).
- Finished games are also reported to `/api/result` for everyone's numbers.

### Where a streak can break at scale (most likely first)
1. **Two devices or two tabs.** All results live in **one key** (`fog:results`). Phone and desktop each load it, each
   add their own game, each save the whole thing: the last save wins and the other day's result is gone. A gone
   result is a gone streak day. Same for boats, looks and sightings (each is one big key).
2. **A failed save is forgotten.** If the network drops while a result is being saved, nothing retries it. The
   player sees the win; the server never gets it; tomorrow the streak is broken.
3. **A failed load is invisible.** The player plays a whole day without saving and isn't told (the only sign is the
   dev pill). Their result never reaches the server.
4. **Half-saved games.** Recording a win writes several keys one after another (results, then looks, then boats…).
   If the page closes in the middle, the keys disagree. Today `loadProgress` quietly patches this on the next load,
   which is why it writes (Part 4, #9).
5. **The phone's clock decides the day.** "Today" and `playedOn` come from the device. A wrong clock (or time
   zone change while traveling) can put a game on the wrong day.
6. **No shape check, no version** (Part 4, #7–8): an old or broken save is read as if it were right.

### The fix (best practice for this kind of game)
**a. Save facts, one key each, written once.** Instead of one big key that gets rewritten, each fact gets its own key:
```
fog:v2:result:2026-11-30:easy        → DayResult           (one per game, written once, never rewritten)
fog:v2:sighting:crab:2026-11-30:easy → { on: DateKey }      (one per sighting)
fog:v2:mended:2026-11-28             → { with: 'one'|'three', on: DateKey }
fog:v2:spyglass:2026-11-30:hard      → { on: DateKey }      (a golden one used in that game)
fog:v2:look:canoe:sea                → { on: DateKey, by: GameKey }   (a boat look earned)
fog:v2:find:compass-gold             → { on: DateKey }
fog:v2:settings                      → Settings              (the one key that changes)
fog:v2:game:2026-11-30:easy          → GameState             (in progress; changes on every tap)
```
Two devices can't erase each other: each writes **different** keys, and a key that's written once has only one
possible value. Counts are just "how many keys of this kind".

**b. Everything else is worked out, on load, without writing:** streak, wins, which boats and looks are earned,
golden Spyglasses left, repairs in hand, Progress, Stats. A missing look key is simply worked out again and saved
**when a game is recorded**, so loading never writes.

**c. A save outbox.** Every save goes into a small queue that's also kept on the device. If sending fails, it's
retried (a few seconds later, and again on the next load) until the server says OK. Nothing is dropped.

**d. A visible save status.** If loading fails, retry it a few times; if it still fails, a quiet line says
"Can't reach Reddit right now: this game won't be saved." If saves are stuck in the outbox, the same kind of line.

**e. Check and migrate on load.** Every value is checked against its shape (Part 5.4). The first load after the
update copies the old keys into the new ones (`fog:results` → one `result` key per game, and so on), checks the
copy, and only then marks the player as moved (`fog:v2:moved`). The old keys are **kept**, untouched, as a backup.
Running the move twice gives the same answer, so a page closing halfway is harmless.

**f. The server says what day it is.** `GET /api/save` also returns the server's `today`; the game uses it instead
of the phone's clock.

### Order of work (all on the branch; nothing goes live before judging ends)
1. `model/` types and checks (Part 5), with tests. Nothing saved changes.
2. The rules stop importing the test switches; `loadProgress` stops writing (boats awarded on record and on repair).
3. The outbox and the save status (c, d), on today's keys. This alone fixes "a failed save is forgotten".
4. The new one-fact-per-key layout and the move (a, b, e), with tests that run the move on real-looking old saves,
   twice, and halfway.
5. The server's `today` (f). Needs a small server change.
6. A fake server in the tests (an in-memory key store), so the Reddit version is tested like the local one,
   including two devices saving at once and saves that fail.

### The server (Devvit, `server/api.ts`, read Dec 6)
| Redis key | Type | Holds |
|---|---|---|
| `save:{userId}` | hash | every saved item for one player: field = the game's key, value = JSON text |
| `day:{date}:{mode}` | hash | one board's totals: `players` (finished), `n` (won), `sum` (winning scores) |
| `all:{mode}` | hash | the same totals for every board of that mode |
| `counted:{date}:{mode}` | hash | userId → times reported, so each player counts once per board |

What this means for the fix:
- **One hash per player fits the one-fact-per-key layout perfectly**: each fact becomes one field of that hash.
  Writing one field never touches the others, so two devices can't erase each other's results. Hundreds of fields
  per player (two games a day for years) is small for Redis.
- **Write-once on the server:** results, sightings and mended days can be saved with "set only if it isn't there
  yet" (`hSetNX`, if Devvit's Redis offers it; otherwise the server checks first). Then the **first finished game
  counts forever** even if two devices race: the rule the game already promises, enforced where it can't be broken.
- **The server checks what it's given** (today it saves any key and any size): known key shapes only, a size limit,
  and the value must be valid JSON of the right shape.
- **`GET /save` also sends `today`** (the server's date), so the phone's clock doesn't decide the day. Done as a new
  route (`/api/v2/load`), so the live game keeps working unchanged until the new one ships.
- **Everyone's numbers:** `/result` counts the player, then adds to the totals in separate steps; if it stops
  halfway the player is marked counted but the totals miss them. Doing those steps together (a Redis transaction,
  if Devvit offers one) closes that gap. The score is taken from the game as sent; once results live on the server
  (write-once), the server can work the score out itself.

**Plan for Devvit: nothing changes there before judging ends (Dec 16).** The rebuild is tested on the web version
first, for at least a week. The server changes above are written and tested on the branch with a fake in-memory
Redis, and only go to Devvit after that.

---

## Part 7. The v2 save layout, as built (Dec 6)

Built on the branch and tested on the web version only. Devvit hasn't changed.

### What's saved
Every fact is its own key, written once with `setOnce` (`data/record.ts` has the full list):
`v2:result:<GameKey>`, `v2:boat:<kind>`, `v2:look:<StepKey>`, `v2:admiral` (retired), `v2:cup:<track>:<year>`, `v2:sighting:<kind>:<slot>`,
`v2:repair:<first day>`, `v2:golden:<GameKey>:<n>`, `v2:find:gold|silver`. Two keys change on purpose:
`v2:sails:<kind>` (the look a boat sails in) and `v2:added` (testing extras). `v2:moved` marks a moved save.
These stay as they were: games in progress (`game:<GameKey>`, `practice-easy`, `practice-hard`; since Dec 25 one `practice`) and settings
(`prefs`, `planeChoice`, `planeFlights`). Settings as one shape is in LATER.md.

### How it's read
`readRecord` turns the keys into one `PlayerRecord` (model/player.ts), checking every value with `checkFact`
(model/validate.ts). A value that doesn't fit is skipped and listed in `api.problems()`. Everything else
(streak, wins, repairs, golden Spyglasses left, boats due, the fleet screen, the averages) is worked out by the
pure functions in `rules/progress.ts`. **Loading never writes.** A look the player has reached but that isn't saved
yet (a boat added in an update, say) shows as earned today, and is saved with the next recorded game.

### The move from v1
`data/migrate.ts` runs the first time the new code opens a save. It copies every old key into the new layout, skips
and reports anything broken, and writes `v2:moved` last. The old keys are never touched. Tested on a real save,
twice in a row, stopped after every possible write and then finished, and on old formats.

### Decided changes (everything else is checked to be the same as v1)
1. **One albatross per game.** v1 counted every albatross guess, even two in the same game. Now each game counts
   once (as decided: `game` stops one game counting twice). Albatrosses from old saves keep their count.
2. **First-sighting dates are the day it happened.** v1 showed the puzzle day for the nautilus, crab, hermit crab,
   lobsters, walruses, barnacle, starfish and sand dollar, and the day played for the albatross. Now every sighting
   shows the day it happened. This only differs for past days played later.
3. **A double tap can't spend two golden Spyglasses.** Each Spyglass use in a game has its own key.
4. **One source of today** (`data/today.ts`). The albatross and the Spyglass's "next boat" used the clock directly.
   They still do, but through that one function, which the server can take over later. (Correction to
   REFACTOR-STRATEGY.md: the albatross's date wasn't wrong. It's the day it happened, which is what v2 keeps.)
5. `looksEarnedBy` lists every look, with `''` for "no game". v1 sometimes left those out. Both read as "no game".

### How it's tested
- `data/scenarios.test.ts`: four scripted stretches of play (six weeks with a repair, rare sightings, past days,
  Spyglasses and compasses) through the old code (`data/legacy`, kept only for this) and the new code. Every
  answer matches, live and after moving, apart from the decided changes above.
- `data/migrate.test.ts`: the stores, the real save, twice = once, stopped at every write, old formats,
  broken values, and "loading never writes".
- `data/api.test.ts`: the game's rules for saving (63 tests), now reading only through the api.
- In the browser: a real old save loaded into the new build moved to 98 facts, the old keys stayed the same, and
  the fleet showed every rare sighting, with no errors.


## Practice in one save (Dec 25, docs/PRACTICE-ONE-SAVE-PLAN.md)
Built.
```ts
type PracticeMode = 'practice';                     // one mode; marks and spots live in the game (GameState.slots, perSpot)
// fog:practice          GameState                  the practice game: in progress (kept however long), or finished
//                                                  (kept until the midnight after the day it ended, then a new board)
// fog:practice-setup    { perSpot: boolean; slots: number }   the setup a new practice game uses: the last one played
//                                                  (written with every practice save). None yet: the Open Sea (totals, 5)
```
- `fog:practice-easy` and `fog:practice-hard` are removed when the save code starts (built), not moved (only family
  plays the web version). `Prefs.practice` is gone (an old save that still has it loads; it's ignored).
- A finished game remembers when it ended (`GameState.endedOn`, stamped when it's saved finished), so the next-midnight
  rule can be checked (rules/practice.ts: practiceKept).
- Later, the practice pool (docs/LATER.md) adds one saved fact per practice animal found, like the urchins.
