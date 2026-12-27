# Practice: one save (plan, Dec 25)

Found in the code review of Dec 25. Not built yet.

## The problem
Practice used to have two sizes, each a mode with its own save: `practice-easy` (the Bay's 4 spots) and
`practice-hard` (the Open Sea's 5). Since Dec 24 a practice game carries its own marks and spots (rules/practice.ts),
so the two modes no longer mean anything. Leftovers:
1. Screen readers hear the mode, not the game: a 6-spot totals game can be "Practice fleet, Bay" (gameWords.ts).
2. Two saves, chosen by accident: the Practice tab always opens `practice-easy` (the setting that remembered the last
   size is never written now); the results' Practice button opens `practice-hard` after an Open Sea game. You can land
   in an older game set up differently from the one you last played.
3. Styles keyed on the old modes: the class `game--practice-easy` now means "marks under each ship", and one rule
   (`.game--totals.game--practice-easy`) can never match.

## The plan: one practice mode, one save
- **One mode, `practice`** (model/ids.ts), with one starting row in MODES. Its marks and spots come from the game
  itself, as now.
- **A new game uses your last setup** (Dec 25): whatever you played last (anchors with 8 boats, say). Your very
  first practice starts as the Open Sea (totals, 5 spots), the game people most want to get better at.
- **One save**, `fog:practice`, plus the setup (`fog:practice-setup`). Practice remembers only these two (Dec 25):
  - a game in progress waits for you, however long;
  - a finished game stays until the midnight after the day you finished it (finish Monday night: still there all
    Tuesday; from Wednesday, a fresh board). It saves the day it ended (`endedOn`) for this.
- **The old practice saves are dropped, not moved** (Dec 25: only family plays the web version). On first load
  after the update, `fog:practice-easy` and `fog:practice-hard` are removed.
- **The Practice tab and the results' Practice button both open it.**
- **Words from the game:** the heading reads "Practice fleet, 6 spots, totals only".
- **Styles from the marks:** `game--practice` plus the existing `game--totals`; the Bay's waves for marks under each
  ship, the Open Sea's for totals (as today). The dead rule goes.
- **The `practice` setting goes** from prefs (an old save that has it still loads: the check ignores it). The data
  model doc has the new shape (docs/DATA-MODEL.md: *Coming: practice in one save*).
- **What doesn't change:** the urchins (they follow the marks already), the planes (keyed on marks already), Practice's
  picker, the daily games. The old v1 save code (data/legacy) keeps its own old names: it only reads old saves.

## Tests
- The clean-out: old practice saves are removed.
- A first practice starts as the Open Sea; after that, a new game uses the last setup.
- A finished game: still there the next day, gone the day after; a game in progress never expires.
- The heading words for a few setups.
- A practice game saved before the update loads and plays on.
- The usual checks, plus the full app check (about 2.5 min).

## Decided (Dec 25)
- Practice opens the game in progress (or a finished one until the next midnight); otherwise a new game with your last
  setup, or the Open Sea the very first time.
- Practice remembers only the game and the last setup.
- Later, not in this work: the practice pool (docs/LATER.md), every practice animal once, grey until found. It will
  need practice's finds saved (one fact per animal, like the urchins today); this work leaves room for that and
  doesn't build it.

## Steps
1. The clean-out, the new save and its tests (data model and docs/DATA-MODEL.md), no screens.
   Done Dec 25: data/api.ts (one save, the setup, endedOn, the clean-out when the save code starts), rules/practice.ts
   (PRACTICE_START, practiceKept), model/validate.ts (the new keys, slots and endedOn checked), data/practiceSave.test.ts.
   Until step 2, both practice tabs share the save (it opens with the tab's mode).
2. The mode change through rules and screens; heading words; styles.
   Done Dec 25: one mode, 'practice' (model/ids.ts, MODES starts it as the Open Sea); the heading names the setup
   ("Practice fleet, 6 spots, totals only"); the Practice tab and the results' button open it; waves follow the marks;
   the old prefs.practice is gone; the old practice keys count as 'retired' until removed. The row count's rule for games
   saved before sizes went too (those saves are gone). Tests: gameWords.test.ts, practice tests moved to 'practice'.
3. Check: tests, types, the full app check, and a practice game played from each way in.
   Done Dec 25: all checks, the full app check (77 pass), and Practice opened from the tab and from a result's Practice
   button (both: "Practice fleet, 5 spots, totals only"). Found on the way: the fog card kept its first number of
   shapes when the spots changed (8 spots showed 5); fixed in FogCard.tsx.

**Built: practice is in one save.**
