# Fleet in the Fog: file structure plan (step 2b)

A proposal, written before moving anything. Nothing below has been moved yet.

## Today, in one picture
```
src/
  App.tsx, main.tsx
  api.ts, config.ts, devUrl.ts, prefs.ts, look.ts, tips.ts   ← data and settings, loose at the top
  Boat.tsx, Creature.tsx, Scenery.tsx, Compass.tsx,
  Spyglass.tsx, Trophy.tsx, Icon.tsx                          ← drawings, loose at the top
  game/          ← the rules (pure, tested). Already in good shape.
  components/    ← a mix: drawings (TrayIcons, NoteFlag), shared pieces (TopBar), game pieces (Board, FogCard),
                   results (DayPanel), help (IntroModal, RulesCard), dev tools (DevBar)
  screens/       ← GameScreen 686 lines, Fleet 681, HarborLog 123, HowToPlay 23
```
What's wrong with it:
- **No rule for where a file goes.** "components" holds drawings, game pieces, a results panel and dev tools.
- **Drawings are scattered:** 7 at the top, icons inside TopBar.tsx (book, lighthouse, bottle, sailboat, waves),
  more in TrayIcons.tsx, anchors inside Board.tsx, the plane inside BannerPlane.tsx.
- **Two giant screens:** GameScreen and Fleet each do many jobs in one file.
- **The same thing built several ways:** five pop-ups (end card, Notes, Options, Replay check, the welcome card / rules card)
  each make their own overlay, Escape key and focus. The "Keep playing" buttons are written twice.
- **Dead code:** `Icon.tsx` is not used anywhere.

## The rules (where a file goes)
1. **`rules/` = the rules** (was `game/`; renamed so it isn't confused with game-pieces and screens/game). Pure functions, no React, no storage. Unchanged.
2. **`data/` = remembering things.** Saving, loading, settings, the server. No drawing.
3. **`art/` = drawings.** Every SVG picture, and nothing else: no clicks, no state.
4. **`ui/` = building blocks that know nothing about ships.** A button with an icon, a pill group, a pop-up.
5. **`screens/<screen>/` = one folder per screen,** holding that screen's file plus the pieces only it uses.
6. **A piece used by two screens moves up to `game-pieces/`** (game-aware pieces shared across screens).
7. **One name per thing,** and the file is named after the component it exports.
8. **Logic stays where it is in this step.** Moving markup into its own file is fine; changing how the game
   behaves is not. (Pulling GameScreen's timers into hooks is a separate, later step, if ever.)

## The plan
```
src/
  main.tsx
  App.tsx                     the app shell: which screen is open, the top bar, the welcome card
  rules/                      (renamed from game/, content unchanged) game.ts, reducer.ts, dates.ts, badges.ts, repairs.ts, share.ts + tests
  data/
    api.ts (+ api.test.ts)    saving and the server. MOVED ONLY: content unchanged, import paths updated
    prefs.ts  look.ts  tips.ts  config.ts
    devUrl.ts                 the ?test / ?seed add-ons
  art/
    Boat.tsx  Creature.tsx  Scenery.tsx  Compass.tsx  Spyglass.tsx  Trophy.tsx
    Plane.tsx                 the plane drawing (PlaneBody, PlaneIcon) out of BannerPlane.tsx
    Anchors.tsx               AnchorMark, MiniAnchor (out of Board.tsx)
    NoteFlag.tsx
    icons.tsx                 every small line icon in one place: bottle, book, lighthouse, sailboat, waves
                              (out of TopBar.tsx) + dots, binoculars, spyglass line, check (TrayIcons.tsx)
  ui/
    IconButton.tsx            IconButton, CloseButton, ButtonIcon (out of TopBar.tsx)
    PillGroup.tsx             a row of on/off pills (Practice switches, the log filters, Fleet's Harbor / Still to find,
                              Harbor light) — today written out by hand four times
    Segmented.tsx             Bay / Open Sea / Practice style switch (if it differs from PillGroup only in looks,
                              it becomes one component with a `look` option)
    Dialog.tsx                one pop-up: overlay, card, title, Escape and focus, used by every pop-up below
  game-pieces/                game-aware pieces used by more than one screen
    TopBar.tsx                the bar and its nav
    KeepPlaying.tsx           Today's Bay / Harbor log / Your fleet (results panel + the tray after Practice)
    RepairCard.tsx            (results + Achievements)
    LegendKeys.tsx            (the board's key + the welcome card)
    RulesCard.tsx             (Achievements' guide, the welcome card, How to play)
    HowToPlayRules.tsx        (out of IntroModal.tsx: welcome card + How to play)
    BannerPlane.tsx           (the board + the plane card in Achievements)
  screens/
    game/
      GameScreen.tsx          state, handlers and the page order only
      ModeSwitch.tsx          Bay / Open Sea / Practice
      PracticeSwitches.tsx    the two pill rows
      FogLine.tsx             score + fog card, in one row
      ScoreTile.tsx
      FogCard.tsx
      board/
        Board.tsx  WaveSlot.tsx  SpotMarks.tsx  Pegs.tsx
      tray/
        Tray.tsx              tools, ships (or Keep playing), main button, in that order
        TrayTools.tsx         Options, Lookout, Spyglass, Reveal
        ShipPicker.tsx
        MainButton.tsx        Log guess / Keep trying / New game
      CarryToggle.tsx
      dialogs/
        EndDialog.tsx  NotesDialog.tsx  OptionsDialog.tsx  ReplayConfirm.tsx
    results/
      ResultsPanel.tsx        (today's DayPanel.tsx: "the day's results")
      ResultStats.tsx         score, guesses, hints, streak, harbor score
      EarnedCards.tsx         the animal card and the boat card
      SightingNotes.tsx       walrus, barnacle, starfish, hermit, crab, nautilus notes
      NextSteps.tsx           Next / Keep playing / This game
    log/
      HarborLog.tsx  WeekPager.tsx  DayRow.tsx
    fleet/
      Fleet.tsx               the page order only
      FleetGuide.tsx          How to build your fleet
      Averages.tsx            the averages table + safe passage
      StillToFind.tsx
      AnimalSightings.tsx
      StreakFleet.tsx         the harbor, the chosen boat, its looks
      ShipsStores.tsx         repairs, golden spyglasses
      RareSightings.tsx
      Settings.tsx            Harbor light, descriptions, the plane
    help/
      HowToPlay.tsx
      WelcomeCard.tsx         (today's IntroModal.tsx)
  dev/
    DevBar.tsx
  styles/                     (the CSS steps decide what goes here; nothing moves into it yet)
```

## Renames (one name per thing)
| Today | Becomes | Why |
|---|---|---|
| DayPanel | ResultsPanel | everywhere else we say "the day's results" |
| IntroModal | WelcomeCard | it's the welcome card |
| TrayIcons.tsx | art/icons.tsx | one home for all icons |
| `dock*` | `tray*` | done in step 2 |

## Order of work (each step: build, 165 tests, the 58 checks, wireframe, commit)
1. Create the empty folders. Move files that only change folders (art, data, game untouched, dev). No content changes.
2. Pull the drawings out of TopBar, TrayIcons, Board and BannerPlane into `art/`.
3. `ui/`: IconButton, PillGroup, Segmented, Dialog; switch each pop-up and pill row over, one at a time.
4. `game-pieces/`: TopBar, KeepPlaying, RepairCard, LegendKeys, RulesCard, HowToPlayRules, BannerPlane.
5. `screens/game/`: split GameScreen.
6. `screens/results/`: split DayPanel into ResultsPanel and its pieces.
7. `screens/fleet/`: split Fleet.
8. `screens/log/`, `screens/help/`.
9. Delete what's left over (Icon.tsx if still unused, empty folders). Review the tree as a whole.

## Decided (Dec 6)
- `api.ts` moves to `data/` (content unchanged, import lines only).
- Shared game pieces live in `game-pieces/`. The rules folder is renamed `rules/` so "game" means one thing.
- DayPanel → ResultsPanel, IntroModal → WelcomeCard.

## Progress
- [x] 1. Folders, files moved, imports updated.
- [x] Review bugs: rare-sighting cards are real buttons (SightingNotes); `creatureForScore` lives once in `rules/creatures.ts`.
- [x] `rules/ships.ts`, `rules/creatures.ts`: names, kinds, the ladder. `art/` holds only drawings.
- [x] `dev/`: devUrl, DevBar, flags (the test switches, out of config).
- [x] `app/`: App, TopBar, WelcomeCard.
- [x] `art/`: icons.tsx (every line icon), Anchors, Plane. Unused Icon.tsx and CloseButton removed.
- [x] `ui/`: Dialog (every pop-up), PillGroup (every one-of-several row), InfoCard (picture + title + line cards), IconButton.
- [x] `game-pieces/`: KeepPlaying, HelpRules, RepairCard, LegendKeys, RulesCard.
- [x] `screens/game/`: GameScreen (state, handlers, page order), ModeSwitch, PracticeSwitches, Legend, ScoreTile, CarryToggle,
      FogCard, board/ (Board, WaveSlot, SpotMarks, Pegs, BannerPlane), tray/ (Tray, TrayTools, ShipPicker, MainButton),
      dialogs/ (End, Notes, Options, ReplayConfirm), results/ (ResultsPanel, ResultStats, EarnedCards, SightingNotes, ThisGame).
- [x] `screens/fleet/`: FleetScreen, FleetGuide, Averages, StillToFind, AnimalSightings, StreakFleet, ShipsStores, RareSightings, Settings.
- [x] `screens/harbor-log/`: HarborLogScreen, DayRow. `screens/help/`: HelpScreen.
- [x] Names: every view is `…Screen`; players see Help, Harbor log, Your fleet.

Changed from the plan while doing it:
- The results panel lives in `screens/game/results/`: it's part of the game view, not a screen of its own.
- No FogLine file: the fog line is two lines in GameScreen (score + fog card), not worth a file.
- No separate Segmented: it's PillGroup with `variant="segmented"`.
- Added `ui/InfoCard` (the review found the same card built ~20 times) and `screens/fleet/fleetTypes.ts`.

- [x] GameScreen (686 → 244 lines): its moving parts are hooks in `screens/game/hooks/` (useSavedGame, useEndSequence,
      useFogNotes, useHelpers, useGreyedShips, useGameKeys); screen-reader words in `gameWords.ts`.
- [x] FleetScreen (681 → 118 lines): one `progress` object from `useFleetData` instead of ~20 separate states;
      boat looks worked out in `boatLooks.ts`; the rare sightings list built in RareSightings (`rareItemsFrom`).

- [x] `model/` (Dec 6): every type in one place (ids, game, fleet, player, settings, views, community, gameApi) and
      `validate.ts`, the checks for saved data (DATA-MODEL.md). `rules/` and `data/` import their types from it.

Left on purpose:
- `data/api.ts`: split after judging (contract vs local version).

Player-visible changes in this step (the rest is structure):
- Names: the bar says Help / Harbor log / Your fleet (was Instructions / Play past games / Achievements); the nav buttons
  are called Help, Harbor log, Your fleet; the welcome card's link and the rules card title say Help (was How to play);
  the Descriptions setting says "Help still has them all".
- Escape now closes every pop-up (Notes, the result card, How to build your fleet), not only Game options.
- Results: the rare-sighting cards are real buttons (keyboard and screen readers can use them).
- Your fleet: the rare-sighting cards show (grey) right away instead of appearing once the data has loaded.

## Self code review (Dec 6, after step 1)

### Bugs the review found (fix first)
1. **More fake buttons.** The rare-sighting cards on the results panel (walrus, barnacle, starfish, hermit, crab,
   nautilus) are `div`s acting as buttons (`rareTap`), with blocks inside. The HTML check missed them because they only
   appear right after a rare sighting. Fix: one real `<button>` card, like the earned cards.
2. **The same rule written twice, differently.** "Which creature does this score bring" is worked out in GameScreen
   (with a bare `8`) and in ResultsPanel (with `MOST_GUESSES_TRACKED`). It belongs in `rules/` once:
   `creatureForScore(points)`.

### Structure
3. **Drawings hold game data.** `art/Boat.tsx` holds the ship names and kinds; `art/Creature.tsx` holds the creature
   ladder (a scoring rule) and names; `art/Compass.tsx` holds reading timers. Rules and screens import them from a
   drawing file. Fix: `rules/ships.ts` and `rules/creatures.ts` (names, kinds, ladder); art keeps only pictures.
4. **Dev tools in two places.** `data/devUrl.ts` and `dev/DevBar.tsx`, and `data/config.ts` mixes real settings
   (new game time, theme) with test switches (`?test`, `?answer`, `?plane`). Fix: `dev/` holds devUrl, DevBar and
   a `dev/flags.ts` for the test switches; `data/config.ts` keeps only real settings.
5. **The app shell has no home.** App.tsx is at the top, TopBar is in game-pieces (used only by App), WelcomeCard
   is in screens/help (it isn't a screen; App shows it over any screen). Fix: an `app/` folder with App, TopBar,
   WelcomeCard. game-pieces is then only for pieces truly shared by screens.
6. **A piece in the wrong file.** WelcomeCard.tsx also exports `HowToPlayRules` (used by How to play). Fix: its own
   file in game-pieces (planned).
7. **BannerPlane isn't shared** once the plane drawing moves to art: only the board uses it. It goes to
   `screens/game/board/`.
8. **`api.ts` is 665 lines**: the contract (types, `GameApi`) and the local version (localStorage) in one file.
   Worth splitting into `data/apiTypes.ts` + `data/localApi.ts` **after judging** (it's the danger-zone file).

### Naming (one name per thing)
9. **The fleet screen has four names:** the folder and file say Fleet, the bar says "Achievements", the heading says
   "Your fleet", the nav says "Lighthouse: your fleet". Pick one for the code and one for players.
10. **The log has two:** "Harbor log" and "Play past games" (and "Past games" in the sightings text).
11. **Help has three:** folder `help`, file `HowToPlay`, bar "Instructions".
12. **Screen files are named two ways:** `GameScreen` vs `HarborLog`, `Fleet`, `HowToPlay`. Pick one pattern.
13. **Class names that lie:** the end card and the rules card use `notes-modal__card`; the walrus, crab, hermit and
    every extra sighting use `nautilus-card`; the Settings cards (Harbor light, plane) use `trophy-card`.
    These get fixed in the CSS step, with the new names agreed now.
14. `rules/game.ts` inside `rules/`: fine for now, but "game" is still the most overloaded word in the project.
15. `art/TrayIcons.tsx` becomes `art/icons.tsx` (planned); `art/Icon.tsx` is unused (delete).

### Reuse
16. **Pop-ups:** five built by hand (end card, Notes, Options, Replay check, rules card / welcome card). One `Dialog`.
17. **On/off pill rows:** five built by hand (mode switch, Practice pills, log filters, Harbor / Still to find,
    Harbor light). One `PillGroup`.
18. **Sighting cards:** the results panel has six near-identical blocks, Achievements has four hand-written rare cards
    plus a mapped list for the rest. One `SightingCard` fed by a list (name, picture, line), used by both.
19. **Keep playing:** still written twice (results + tray). One `KeepPlaying`.
20. **Button with an icon** (`outline-btn with-icon` + `ButtonIcon`): repeated by hand; folds into one `IconLabelButton`
    or stays a pattern, decided with the CSS.
21. **Props that patch a reuse problem:** `LegendKeys keyClass`, `RepairCard wide`. Re-check them when splitting.

### What's good and stays
- `rules/` is pure and tested (165 tests); nothing in this plan touches it except adding `ships.ts`,
  `creatures.ts` and `creatureForScore`.
- One Board for the live game and the finished board; one play area for all three modes.
- The game screen skeleton (step 2) reads top to bottom in screen order.


## Added in the review fixes (Dec 6)
- data/usePrefs.ts — `usePrefs()`: every component reads settings through this and redraws when they change.
  prefs.ts keeps one cached copy and tells listeners when it is saved.
- app/harborLight.ts — the only place that sets `data-look` on the page (Light / Dark / Auto). The data layer
  (look.ts, tips.ts) only saves; it never touches the page.
- game-pieces/Description.tsx — a note that hides when Descriptions is off (`is-quiet` + `aria-hidden`).
- ui/Dialog.tsx — `useDialogOpen()`: true while any pop-up is open. useGameKeys takes `paused` instead of
  looking at the page.
- ui/useScrollTo.ts — jump an element into view when asked. Fleet's "open at this animal / boat / rare sighting"
  uses props (`scrollHere`, `focused`) instead of finding elements by id.
- screens/game/results/useResultsData.ts — everything ResultsPanel loads, in one hook. The panel only works
  out what to show.
- Left on purpose: Board's finger-drag hit test (`elementFromPoint`) and the copy fallback in ThisGame —
  both are the normal way to do those things.

## Added in the data refactor (Dec 6)
- data/store.ts: `SaveStore`, plus `localStore(prefix)` (the browser) and `memoryStore()` (tests).
- data/record.ts: the v2 keys, `readRecord` (keys → one PlayerRecord, checked) and the write-once savers.
- data/migrate.ts: `moveToV2`, the one-time move from the old layout.
- data/today.ts: `todayKey()`, the one place that asks what day it is.
- data/api.ts: `makeApi(store)`, the GameApi over a store. `api` is the one the game uses.
- rules/progress.ts: everything worked out from the record (streak, repairs, golden Spyglasses, boats due,
  Progress, Stats). Pure.
- data/legacy/localApiV1.ts: the old save code, for tests only (delete later: LATER.md).
- data/scenarios.testkit.ts + scenarios.test.ts: scripted play through old and new code; migrate.test.ts.

## Styles (CSS step 3, Dec 6)
app.css (1,400 lines) was split, rule by rule, into the files next to what they style:
styles/elements.css, app/app.css, ui/ui.css, game-pieces/pieces.css, screens/game/game.css, board/board.css, tray/tray.css,
results/results.css, dialogs/dialogs.css, screens/harbor-log/log.css, screens/fleet/fleet.css, dev/dev.css.
src/styles.css loads them in that order, after theme.css, in layers (tokens, base, app, components, dev).
Each file says at the top what it styles and which layer it's in.
