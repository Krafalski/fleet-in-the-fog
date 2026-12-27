# Practice: choose the spots (built Dec 24)

What the designer decided (mockup: docs/mockups/practice-spots-mockup.html, round 3), and how to build it so it stays tidy.
The daily games don't change.

## What the player sees

- **Play: Bay / Open Sea.** One tap sets the picker: Bay is Each ship, 4 spots; Open Sea is Totals, 5 spots.
- **Make your own:** Each ship or Totals, then Spots: 4 to 8 with Each ship, 4 to 6 with Totals (7 and 8 aren't
  offered with Totals at all, not grayed out).
- **Guesses:** Each ship: 6 at 4 spots, one more per spot (10 at 8). Totals: 8 at 4, 10 at 5, 12 at 6.
- **Colors (Dec 24, mockups first):** the Play buttons follow the game colors (Bay light with dark text, Open Sea
  dark with light text) and get the gold ring when chosen. A preset lights up whenever the picker matches it (Each
  ship + 4 lights Bay; Totals + 5 lights Open Sea), and neither lights up for anything else. Each ship / Totals
  always has one chosen. Spots: each number gets its own chosen color (gold, moonlight silver, burnt peach, …), so a
  familiar size is easy to spot at a glance.
  Picked from the mockup (docs/mockups/practice-colors-mockup.html): 4 gold, 5 moonlight (with a thin edge), 6
  burnt peach, 7 sea glass, 8 lavender. The Play ring uses --highlight (gold by day, moonlight in Storm).
- **Locked once you play:** everything can be changed until the first row is logged. After that the picker grays
  out, and tapping any part of it (Play, the marks, the spots) opens a small popover: "Start a new game to change
  these." with a New game button right in it (the same new game as in the Options menu).

## How to build it

1. **One rule table** (rules/practice.ts, new): the presets (built from MODES.easy and MODES.hard, so they can't drift
   apart), the spots each kind of marks allows, and `practiceGuesses(perSpot, spots)`. Unit tested.
2. **A practice game carries its own size.** GameState gets an optional `slots`; one helper, `slotsOf(state)`, returns
   it, or the mode's usual size (daily games, and practice games saved before this). Every place that reads
   `MODES[mode].slots` for a game on screen asks `slotsOf(state)` instead: the empty row (reducer), the win check
   (isWin), the fog card, the board. `rowsFor` takes the state too, and the old mid-game "Totals gets 8 rows" rule
   (PRACTICE_BAY_TOTALS_ROWS, keepWide) goes away, since the marks can't change mid-game any more.
3. **New practice games** take a setup `{ perSpot, slots }`: newGame and the practice puzzle use it. The two practice
   mode ids stay as they are (saved games and the "last practice" setting use them); the setup is saved in prefs.
4. **The board sizes itself from the number:** `--slots` set from `slotsOf(state)` with a data attribute for the size
   steps (slot height 44 / 40 / 36 / 32 px), instead of one CSS rule per mode. The boat size in the fog card follows.
5. **The picker** (PracticeSwitches rewritten): Play presets, Make your own, Spots, the lock, and the popover.
6. **Checks:** unit tests for the table and the reducer; func-check: a preset, a custom size, the lock and popover;
   screenshots at 4 to 8 spots on a phone.

Not touched: daily games, scores, streaks, sightings, the share text (daily only), the walrus rule (daily only).
