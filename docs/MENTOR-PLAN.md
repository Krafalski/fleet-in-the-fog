# Mentor mode (Practice): build plan

Mockup: docs/mockups/mentor-mode.html (v3). Decisions: docs/LATER.md, "Trainer mode for Practice".
Mockups are sketches. Build from the real app's components and layout, not the mockup's look.

## What it is

Mentor is a switch in Practice that helps you learn while you play:
- how many fleets are left after each row;
- the live marks (known spot, in the fleet, ruled out) on logged rows;
- a preview for a full row that isn't logged yet;
- two recommend buttons: Steady ("Could be the fleet") and Knuth ("Narrows it most").

Nothing a Mentor game earns counts: no practice animal, no chest find, no sightings.

**Scope of the first build: totals only, 4 to 6 spots.** With marks under each ship, the anchors already show
nearly everything. At 7 and 8 spots the counting would need a different method (each spot on its own).
Per-spot Mentor is a later step. The Mentor button doesn't show in per-spot Practice.

## Phases (one zip each, tested in the browser before the next)

1. **Switch, panel and board numbers** (built Jan 1). The Mentor tool button, the panel taking the setup's place, fleets left beside
   each logged row, the three marks, and the Options pop-over with its four switches and Reset to defaults. Mentor
   games keep no finds.
2. **Preview and recommend** (built Jan 1). The preview line for a full, unlogged row, and the Steady and Knuth buttons that fill the
   row (worked out in the solver worker). Also built with it: fairer marks (extra copies fade once a kind is all found;
   'elsewhere', a greyed dashed ring, for a ship in the fleet that can't be in its spot), count badges on repeated dashed
   ships, marks hidden while the fleet sails home, a finished board keeping the marks from just before the win,
   "Found" on the winning row, and Mentor's own line on the win card in place of an animal.
3. **Motion and looks.** The deliberate board slide when the panel is taller than the setup (phones), the roll
   up/down between boards, reduced motion, the Poster and dark looks, and the Help text.

## Phase 2b: "What the marks mean" (added Jan 1)
- What: a "Marks" button beside Options on the Mentor panel opens a small key, drawn with real board slots: gold,
  dashed, dashed and greyed, faded, and the count badge, each with one plain line, plus "As you play each row, you may
  learn more about earlier rows, so their marks can change." For first-time players who need the guidance.
- Scope: the key, and on a finished board (only then, so it never collides with note flags) a tap on a logged ship
  shows one line under its row saying why it has its mark (mentorWords.ts markWhy). Built Jan 1.
- Files: new screens/game/mentor/MentorKey.tsx; MentorPanel.tsx (adds it); board/Board.tsx and board.css (the why); mentor.css (key styles); game-pieces/marks.css
  (the key's slots use the same mark selectors). No data model change.
- Accessibility: a real button with aria-expanded; the key is a list with each mark's name in words (the samples are
  hidden from screen readers); closes on click-away and Escape, like Options.
- Tests: browser check on phone and iPad (opens, closes, fits on screen).

## Data model

### Saved: preferences (model/settings.ts, data/prefs.ts, model/validate.ts)

```ts
// Practice's Mentor: on or off (the tray's Mentor button), and what it shows (its Options).
export type MentorPrefs = { on: boolean; fleetsLeft: boolean; known: boolean; sure: boolean; out: boolean };
// Prefs gains: mentor: MentorPrefs
// default: { on: false, fleetsLeft: true, known: true, sure: true, out: true }
```

- Reset to defaults puts back everything except `on`.
- The Mentor settings aren't part of the save code. They're display choices, like the look.
- The validator checks each field is true or false.

### Saved: the game (model/game.ts, model/validate.ts)

```ts
mentored?: true; // Practice: Mentor was on at some point in this game, so its win keeps no animal or find
```

- `mentored` is set by a new reducer action, MENTOR_USED, in two cases:
  - when a row is logged with Mentor on;
  - when Mentor is turned on mid-game.
- Once set, it stays set. Turning Mentor off just before the last row doesn't bring the find back. Fair and simple.
- `data/api.ts recordResult` skips `keepPracticeFind` (and the practice sighting) when `state.mentored`. Test in
  api.test.ts.

### Not saved: worked out from the game (rules/solver/mentor.ts)

```ts
export type MentorRow = { left: number; marks: SlotMark[] };       // a logged row
export type Preview = { couldBe: boolean; average: number; worst: number }; // a full row not yet logged
export type Pick = { guess: Fleet; couldBe: boolean; average: number; worst: number }; // a helper's row
```

- `mentorRows(game)`: for each logged row, the fleets left after it, and its marks from what's known **now**. Earlier
  rows' marks update as new clues arrive: the "you could have known" moment.
- `previewOf(game)`: for the row being built, once full: can it still be the fleet, and the fleets it would leave (on
  average, and at worst).
- `pickOf(game, guess)`: the same numbers for a helper's row.

These reuse what's there: `cluesFor` (fromGame.ts), `fleetsLeft`, `averageLeft`, `worstCase` (fleets.ts),
`knowledgeOf` and `slotMarks` (knowledge.ts). There's no new solver math.

## Where the work runs

- **The counts, marks and preview** run on the main thread, memoized on the game's rows. At 6 spots that's under
  46,656 fleets, filtered once per logged row. Measure at 6 spots in the browser in phase 1. If it's slow, move it to
  the worker as a third "want" next to 'guess' and 'field'.
- **The picks** go through the existing worker: `askHelper({ helper: 'steady' | 'knuth', clues, slots, dateKey })`
  (data/solver.ts). Both are asked when a row is logged, so the buttons are ready by the time you look. An answer
  for an older row is ignored.

## Files

New:

```
src/rules/solver/mentor.ts          mentorRows, previewOf, pickOf (pure, no React)
src/rules/solver/mentor.test.ts
src/screens/game/mentor/
  MentorPanel.tsx                   the panel in the setup's place: two RecommendButtons, Options, "Game setup"
  RecommendButton.tsx               a helper's face, its label and its numbers; fills the row
  MentorOptions.tsx                 the pop-over over row 1: four switches, Reset to defaults (ui/useClickAway)
  useMentor.ts                      MentorRow[], the preview, the two picks (asks the worker, drops stale answers)
  mentor.css                        @layer components
src/game-pieces/marks.css           the three marks' look, moved out of training.css so Training and the board share it
```

Changed:

```
model/settings.ts, data/prefs.ts    MentorPrefs and defaults
model/game.ts, model/validate.ts    mentored; prefs.mentor checks
rules/reducer.ts                    FILL_ROW (a helper's row: fills every spot except locked spyglass spots),
                                    MENTOR_USED (sets mentored)
data/api.ts                         a mentored win keeps no practice find or sighting
screens/game/mentor/MentorButton.tsx the Mentor on/off button (Practice with totals only), aria-pressed: beside the
                                    tools on a phone, on its own line under Log guess in the side tray (tray.css)
screens/game/GameScreen.tsx         the head: Mentor panel in place of PracticeSwitches while a Mentor game is on
screens/game/board/Board.tsx        a row's marks and its "N left"
screens/game/board/WaveSlot.tsx     a slot's mark class (is-known / is-sure / is-out, the same names as Training's)
screens/training/training.css       the mark styles move to game-pieces/marks.css
screens/game/dialogs/NotesDialog    a short Mentor section (phase 3)
```

## The head swap (GameScreen)

- **Practice, Mentor on, game under way** (a row logged, not over): show `<MentorPanel>` where `<PracticeSwitches>` is.
  It's the same height (`--head-h`), so the board stays put.
- **"Game setup"** on the panel opens the picker's existing note (PracticeSwitches already locks mid-game and offers
  New game), so there's no new way to start over.
- **The game ends:** the setup comes back and the panel hides. The finished board keeps its numbers and marks.
- **Phones where the panel must be taller:** the board slides down with the panel, and back up before the setup
  returns (phase 3). It's instant with reduced motion.
- **Switching Bay / Open Sea / Practice:** a short deliberate slide. Other screens (Your fleet, Harbor log, Settings)
  just appear.

## Accessibility

- The Mentor tool is a button with `aria-pressed`.
- The Options pop-over:
  - is a labelled group;
  - closes on a tap outside or Escape;
  - sends focus back to its button.
- Each logged row gets one line for screen readers, from the existing `knownLine`: "Row 2: 18 fleets left. Known:
  Green schooner in spot 1. Ruled out: Red mailboat."
- Marks never rely on color alone. Each has its own look: a glow, a dashed ring, or faded.
- The recommend buttons say what they do: "Fill row 3 with Steady's pick: could be the fleet, 1 in 18."

## Tests

- **mentor.test.ts:**
  - counts match `fleetsLeft` row by row;
  - marks come from the latest clues;
  - the preview's couldBe is true only for a fleet that still fits;
  - average and worst match `averageLeft` and `worstCase`.
- **reducer.test.ts:**
  - FILL_ROW keeps spyglass-locked spots;
  - MENTOR_USED sets `mentored` and it stays set.
- **api.test.ts:** a mentored practice win keeps no find; an unmentored one still does.
- **validate.test.ts:** prefs.mentor and game.mentored, good and bad values.
- **Browser check per phase:** Open Sea 5 and Practice 6 spots on a phone and an iPad, in Light, Storm and Poster.

## Open questions

- **The Mentor tool's icon:** Knuth's face (as in the mockup), or a shared mentor mark?
- **The preview wording** when the row can't be the fleet: "A row to learn more" (as in Training), then the numbers?
- **Per-spot Mentor (7 and 8 spots):** later, or never? Its anchors already show most of it.
