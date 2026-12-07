# Data refactor: strategy (Dec 6)

**Status (Dec 6, evening):** steps a–e and g done on the web version. What was built is in DATA-MODEL.md, Part 7.
- Step f (shadow compare) is done as tests rather than a week-long live run: every scripted stretch of play, and a
  real save, give the same screens through the old code and the new one. The live part is the week of hand-testing.
- Step h (the Reddit store and the server) waits until after judging (LATER.md).
- Item 3 below was only half right: the albatross's date is the day it happened, which is what v2 keeps (Part 7).
- Item 4 below (`FLAG_TAP`) is in LATER.md.

The goal: swap what's saved (DATA-MODEL.md) without changing what anyone sees, and end with tests that prove it.

## Before starting (found in today's check)
1. **Back up the real saves first.** Hers and Mom's, exported to files, before any new code opens them.
2. **Test on its own storage.** The rebuild uses a different save-key prefix (or a different web address) than
   the version they play daily, so a migration bug can't touch a real save.
3. **Two clock bugs to fix on purpose, with tests:** api.ts reads the clock directly in two places.
   - An albatross is dated *today*, even on a past day's game (line ~274).
   - The Spyglass "next boat" streak uses the clock, not the game's `today` (line ~294).
4. **Dev code inside game code:** `FLAG_TAP` comes from dev/flags in Board, NotesDialog and useFogNotes.
   Move it to config so dev/ can be left out cleanly.
5. **Rules depend on data:** rules/game.ts imports data/config. Those numbers are game rules: move them into rules/,
   so the direction is always rules → model → data → screens.
6. **15 files call `api` directly** (list in the notes). They are the touch points. The `api` shape is the
   contract: screens must not change during the swap.
7. **No new features until the swap is done.**

## The strategy
1. **Pin today's behavior first (characterization tests).** Feed real saves and scripted games through today's
   api.ts and record what the screens get (loadProgress, loadDay, nextUnplayed…). New code must give the same
   answers, except the bugs listed above, each written down as an intended change.
2. **Keep the seam, swap the inside.** Screens keep calling the same `api` methods. Data commits never change UI,
   and UI commits never change data.
3. **One game logic, three stores.** Write the logic once over a tiny store interface (read, read all,
   write once, write). Stores: localStorage (web), Reddit (server), and an in-memory fake that acts like Redis
   (including write-once) for tests. The same contract tests run against every store. This retires the
   duplicate reddit-api.ts.
4. **Save facts, work out views.** Save only facts (each game result once, each sighting once). Streaks,
   badges and boat looks are pure functions in rules/, tested with tables. Reads never write.
5. **Migration you can run twice.** Versioned (`schema: 2`), adds new keys and keeps the old ones. Tests:
   - running it twice gives the same result;
   - every old result and sighting is still there;
   - real saves give the same screens before and after.
   Old keys stay, so going back to the old code always works (the rollback plan).
6. **Shadow compare before switching.** For a while, work out views from both old and new saves and log any
   difference (dev bar). Switch only after a week of zero differences.
7. **One "today."** It is passed in everywhere (later, the server provides it). No `new Date()` in data or rules.
   Tests set the clock.
8. **Fixing the tests: sort each failing test first.**
   - It checks behavior: keep it and fix only the plumbing.
   - It checks the old save shape: rewrite it to check through `api`.
   - It's obsolete: delete it, and say why in the commit message.
   Never change a test's expected answer in the same commit as the code it checks.
9. **Test layers.**
   - Many unit tests for rules.
   - Contract tests for api plus stores.
   - A few Playwright journeys (func-check.js, moved into the repo).
   - All of it on every commit (CI).
10. **Break it on purpose.**
    - Two tabs open.
    - Offline mid-save.
    - Double tap on Log guess.
    - Refresh mid-game.
    - A past day around midnight, and a different time zone.
    - Replay after a loss.
11. **Small reversible steps, each green:**
    - a) characterization tests
    - b) store interface, fake store and local store, same behavior
    - c) views as pure functions
    - d) reads stop writing
    - e) new facts plus migration, behind a switch
    - f) shadow compare
    - g) switch over
    - h) Reddit store and server write-once (an api.ts/server change, flagged; Devvit stays untouched until after judging)
12. **Done means:** all tests green, a week of shadow compare with zero differences, both real saves migrated
    and checked by hand, the old code still opens the migrated save, and the docs updated.
