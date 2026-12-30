# Training: review an Open Sea game with a harbor pilot

Planned Dec 25, 2026 with the designer. Nothing here is built yet. Build in the steps at the end, each checked before the next.

## What it is

After you finish an Open Sea game, you can replay it next to a helper's game and learn how the Open Sea is solved:
like WordleBot, but in the harbor. It's a review, not a race: you've already played; the helper shows what it would
have done with the same clues, row by row. It counts nothing (no boats, sightings, streak or score).

- **Open Sea only** (totals, 5 spots), morning or noon fleets. The Bay's anchors under each ship make it too easy
  to need training.
- **Only boards you've finished**, so training never spoils a fleet.
- Friendly, not "the AI beat you": the helpers are harbor characters, and the end card says things like
  "You found it in 4. Knuth needed 5. You beat Knuth!"

## Where you find it

1. **Right after a game**: a button in the results (under "This game", by Show my guesses and Copy result):
   "Review with the pilot". Opens that board.
2. **The Harbor log**: each finished Open Sea day gets a review button (morning and noon).

Leaving: the header stays as everywhere (Fleet in the Fog and its icons), so the menu works; and a Back button returns
to where you came from (the results, or the Harbor log).

## The helpers (pick one from a menu; the pilot is the default)

| Character | Method | Open Sea |
|---|---|---|
| The ferry captain (Steady) | Always guesses a fleet that still fits every clue | Easy to follow, a bit slower |
| The harbor pilot (Knuth) | The guess whose worst outcome leaves the fewest fleets (Knuth's minimax) | About 4.8 guesses, never more than 6 |
| The mapmaker (Explorer) | The guess that tells the most on average (the most information) | Slightly better average; sometimes a guess that can't be the answer |

The Open Sea has 7,776 possible fleets (6 ships, 5 spots). The opening guess for each helper is worked out once,
ahead of time; after it, the fleets left shrink fast. The heavier helpers run in a Web Worker so the screen never
stalls.

## The review: step through, row by row

Two boards side by side: **You** (your real game) and **the helper**. A step control walks the rows (Row 1 · Row 2 ·
...), lighting the row on both boards.

Three ways to watch the helper play:
1. **From your clues** (the default): at each row, the helper picks up from your clues so far and shows what it
   would guess next. Both boards show "Fleets left" after the row.
2. **"What if we both started with your opener?"**: the helper plays its whole game from your first row.
3. **Its own best game**, from scratch: the **final comparison**, like WordleBot's. After stepping through, the last
   view is your whole game next to the helper's whole game, played its own way from the first row, so you see
   exactly where the two paths split.

### What each row shows

- **Fleets left** after the row, for both boards: the number to learn from (like WordleBot's "solutions left").
- **What's now certain** (the designer's ask: seeing when she had enough to know), on both boards:
  - a ship known in its spot (every fleet left agrees): that spot **glows** in `var(--highlight)` (gold by day, moonlight
    at dusk and in Storm, like every highlight in the game), with a 1px gap between neighboring glows;
  - a ship known to be in the fleet, spot still open: a softer mark, with a count ("at least 1 red");
  - a ship ruled out: dimmed.
- **A fact line**, worked out from the row, so it's always true: the guess's shape ("two pairs and a single"), what it
  kept from earlier rows and what was new, what it ruled out, fleets left and the worst case it could have left.
  Example: "Two pairs and a single. You tried 3 new ships and kept none from row 1. 58 fleets left. Knuth kept the
  red and blue from row 1 to test their spots."
- **Skill and luck** for each of your rows (like WordleBot; the designer, Dec 25), kept apart so a good guess with bad luck
  still scores well:
  - Skill (0 to 99): how good the guess was before you saw its clues: its average fleets left, against the best
    guess's average and the worst's.
  - Luck: how the clues you got compare with that guess's average: fewer fleets left than average is lucky (3 black
    anchors on row 1; or a no match that rules out 2 ships at once), more is unlucky.
  - With Lookouts and spyglasses: a hint is a clue that shrinks the fleets left before the next row, so each row's
    skill and luck are judged against the fleets left at that moment, hints included (what you really knew). The
    hint itself gets no skill score (the game picks what it shows) but its own line: "Lookout: coral ruled out,
    266 to 120 fleets."
- **Luck for the helper too** (Dec 25): the helper's rows get luck like yours, and the end card names luck
  when it decided the game, framed kindly for the player: "Knuth needed 3, but his row 2 was lucky: that guess
  usually leaves about 19 fleets, and it left 6." Or, the other way: "Your row 2 was unlucky: it usually leaves
  about 40." Comparing the two lucks: within a small margin (5 luck points to start; tune it by playing) they count
  as "about the same luck" and the card says nothing about luck; past it, one side was luckier, and the card says
  which (when it's the helper, the player was "unlucky").
- **A tip** when one fits, from a small set: "The opener that does the most work isn't always the one that finds the
  most right." "A row with nothing right rules out a lot." "Keep a ship you know, and move it to learn its spot."
- **"You could have known"** notes: "After row 3, red had to be in spot 2 (two black anchors, and only spots 2 and 4
  fit both rows). You placed it there in row 5."

## From WordleBot (the designer's screenshots, Dec 25)

Worth borrowing:
- **A summary first**: skill, luck and steps for your game (and, once there's a server, everyone's average).
- **A table that grows row by row**: each row's skill, luck, fleets left, and "info gained" (how much of the
  uncertainty the row removed, as a percent), with the current row in bold and the rows before it faded.
- **The pilot's picks for that row**, ranked, each with its skill, scrolled with little arrows; a check mark on the
  pilot's own choice and on yours if it was a top pick.
- **A friendly line** per row, worked out from the numbers: "Terrific choice: one of the pilot's top picks."
  "Unlucky: 356 fleets could still be the one." "Only one fleet was left, and you found it."
- **"Comparing our guesses"**: your guess and the pilot's, side by side: expected fleets left, actual fleets left,
  chance the guess was the fleet, expected steps still to go. The better number of each pair highlighted.
  Rows alternate (a faint band and brighter words, then plain and softer) so each line reads straight across, like
  the table above it, where past rows are softer and the current row bright (Dec 25).
- **"Comparing our solutions"** (the final comparison): both whole boards, steps and luck under each, a friendly
  line ("Today it took us the same number of guesses. Excellent job."), and a "Reveal guesses" button so the
  boards show only their anchors until tapped.
- **"Explain this table"** and **"Hide spoilers"** links.

Not for now: "What other readers did" and "Everyone's guesses on turn N" need every player's games, so they wait
for Reddit or a database.

## The end card and badges

Mocked Dec 26 (docs/mockups/training-end-card.html). Still to decide (the designer is thinking it over): badges shown only when
earned, or all five with the unearned faded; the orca (a sighting that visits the harbor, or the card only); ties bring
no orca. **an idea (Dec 26): the badges as sea treasures** (a conch shell, a clam with a pearl, coral, and so on)
instead of plain icons. Nothing decided yet.
- **Treasures drawn (Dec 26; docs/mockups/training-treasure-drawings.html):** a pearl (a lavender, shimmery clam
  holding a blush pearl, with a rainbow sheen and a glint that twinkles; kept apart from the conch's pinks), coral (a
  coral-orange sprig on a small rock), an old gold coin (uneven, stamped with the fleet's schooner on a little wave; it
  replaces the message in a bottle, which the instructions already use. Not a cross: the game carries no symbols
  beyond its own ships and animals), a conch (version A of docs/mockups/conch-versions.html: tilted, chunky
  and rounded; it reads best from a distance), and sea glass (as first drawn). The conch's rim is a soft brown
  (#A88356 on light, #F2E4D0 on dark), its spire and spikes in the shell's lighter marks.
- **Decided (Dec 26):** four treasures, with plain names (no jargon): the **pearl**, "Beat the pilot"; the **coral**,
  "Tied with the pilot"; the **conch**, "Nothing wasted" (every guess could have been the fleet); the **sea glass**,
  "Sharp eyes" (kept known ships in their spots). The gold coin is set aside for a later idea (one guess already earns
  the whale). Unearned treasures show as faded outlines. They live in a treasure chest in Training's top bar.
- **The orca (decided Dec 26):** she comes whenever you beat or tie Knuth on the day's Open Sea, worked out by itself
  when you finish (no need to open Training: there's nothing to do there but step through). In the harbor she and the
  day's animal take turns swimming across, orca first, so nothing is replaced. Tapping her says why ("You tied Knuth
  today: you both found it in 5"). To settle when building: Knuth's game is his own from scratch with the day's opener;
  Knuth gets your hints at the same rows (a spyglass on your row 3 is his on row 3 too), and guesses are compared.
- **Treasures are collected in Training (decided Dec 26):** opening a review puts that game's treasures in the chest,
  once per game (older games from the Harbor log too). The end card shows what you found and nudges: "Come back after
  your next Open Sea for more treasure." Nothing goes in the harbor (it stays calm). On days with treasure, the diver's
  note says so: "You tied Knuth today! Take a deep dive to collect your coral."
- **The pilot's name:** Knuth, the harbor pilot. The algorithm is his, so the "How the pilot thinks" card says so
  plainly (Donald Knuth worked out this way to solve Mastermind in 1977), so the name isn't obscure.
- **Where they live** (docs/mockups/training-treasures.html): not in Your fleet; the chest in Training's top bar opens a
  shelf (counts, unfound ones faded), saved per browser.


"You found it in 4. Knuth needed 5. You beat Knuth!" (or tied, or "Knuth found it in 4; you in 6"), with a few
Wordle-style badges, about five so each means something: Beat the pilot, Tied with the pilot, One-guess wonder,
Nothing wasted (every guess could have been the answer), Sharp eyes (every ship you'd pinned down stayed in its spot).
Shown on the end card only, not fleet rewards. ("Sea of anchors" from the first idea doesn't fit the Open Sea: a row
of all black anchors is the win itself. To settle at the mockup.)

## Layout

- **The boards start where the game board starts** on every screen, for muscle memory (rotating a phone moves things;
  that's fine).
- The boards use the game's own small boats (their shapes help colorblind players; no separate colorblind mode
  needed) and the Open Sea's anchor totals.
- **iPad and computer**: side by side, in portrait and landscape.
- **Phone**: landscape, side by side; a few rows of scrolling is fine (most games are 4 to 5 rows; Keep trying can
  make 10). In portrait, a card: "Turn your phone sideways to compare boards", with a small "Compare here instead"
  link that opens You | Helper tabs (for rotation lock, a phone on a stand, or one hand).

## Where the code goes (no spaghetti)

The rules stay pure (no React), the screen only shows, and one hook joins them. Like the rest of the game.

- `src/rules/solver/`: pure, tested, no React
  - `fleets.ts`: every possible fleet; the fleets that fit a list of clues; fleets left after a guess; the worst case
    a guess could leave. Reuses `score` from rules/game.ts.
  - `knowledge.ts`: what's certain after some rows: spots known, ships known in the fleet (counts), ships ruled out,
    and the row each became known.
  - `helpers.ts`: the three helpers (steady, knuth, explorer): given the clues so far, the next guess. Openers worked
    out once and kept as constants.
  - `explain.ts`: a row's fact line and tip (words built from facts, no guessing).
  - `trainingBadges.ts`: the end card's result and badges.
- `src/data/solverWorker.ts`: runs the heavy helpers off the main thread; a small async wrapper the hook calls.
- `src/rules/review.ts` (built Dec 25): which games can be reviewed (Open Sea daily only), the steps, their labels.
- `src/screens/training/`: the screen (shows only)
  - `TrainingScreen.tsx`: the layout, the helper menu, Back.
  - `TrainingBoards.tsx`: the two boards; each row's boats, anchors, glows and fleets left. Reuses the game's `Boat`
    and anchor art (art/Boat.tsx, art/Anchors.tsx); a small read-only board, not the game's Board (which handles
    play, drag and notes).
  - `StepBar.tsx`: Row 1 · Row 2 ..., and the three ways to watch.
  - `RowNotes.tsx`: the fact line, tip and "you could have known".
  - `SummaryCard.tsx`, `HelperPicks.tsx` (the helper's top picks), `CompareGuesses.tsx`, `EndCard.tsx`, `RotateCard.tsx`.
  - `HelperPick.tsx`: the helper's character (placeholder) and the menu to pick another helper.
  - `hooks/useTraining.ts`: the review's state (the game, the helper, the step, the way to watch) and the helper's
    games, from the rules and the worker.
  - `training.css`.
- Hooking in: `app/App.tsx` gets a `training` view (with which board, and where Back goes); the results' "This game"
  row and the Harbor log's day rows get the button.

## To settle before building (Dec 25)

- **Your game has to still be saved.** Finished games stay in the browser (`game:<day>:<mode>`), so any Open Sea day
  played on this device can be reviewed; a day played on another device (or before clearing the browser) can't: its
  Harbor log row simply has no review button.
- **Lookouts and spyglasses are clues too.** A Lookout rules a ship out; a spyglass pins a ship in its spot. The game
  saves which were used, but not after which row, so "you could have known" can't be fair about them yet. Fix: from
  now on, save the row each hint was used on (a small addition to the saved game, with a test). Older games: count
  their hints as known from the start, and say so.
- **The helper gets your hints too** (Dec 25): a Lookout or spyglass you used is a clue the helper also has,
  from the same row on, since it can show a ship the helper couldn't have worked out yet. So the comparison stays
  fair, and needs the row each hint was used on (above). When the helper plays its own game from scratch, it gets
  the same hints at the same rows.
- **Keep trying games** (more than the Open Sea's 10 rows) review the same way; the pilot still needs at most 6.
- **Screen readers and keyboards**: each row is also read as text ("Row 3: red, blue, purple, green, purple. 3 right
  spot, 2 wrong spot. 2 fleets left. Known: purple in spot 5."), and the step buttons work by keyboard (arrow keys
  too). Reduced motion: no glow pulsing.
- **Speed**: the pilot's step after row 1 checks every guess against the fleets left (up to about 9 million checks):
  a fraction of a second in the worker. Openers are worked out ahead of time.
- **Reddit too**: training needs no server, so it can come to the Reddit version unchanged.

## Steps (each one checked, with a short summary, before the next)

1. **The math, no screens**: fleets.ts, knowledge.ts, helpers.ts with tests (including the helpers' averages and
   worst cases on all 7,776 fleets: Knuth never over 6).
2. **The mockups** (phone landscape and portrait, iPad portrait and landscape, desktop; the end card): settle the
   layout before building it.
3. **The review screen**: both boards, the step bar, fleets left and the glows; reached from the results and the
   Harbor log; Back.
4. **The words**: explain.ts (fact lines, tips, "you could have known").
5. **The end card and badges.**
6. **A code review** of the whole feature, then the checks (unit, func-check) and a func-check for training.

## Ways in and the final comparison (Dec 25)
- **Results:** a "Review with the pilot" button in the This game card, under Show my guesses and Copy result,
  with one line under it: "See how Knuth would have played from your clues." Open Sea only.
- **Harbor log:** a small Review button under each finished Open Sea game. To settle: it makes the Bay card
  taller beside it; the other choice is no button, since tapping a finished game already opens its results.
- **Our solutions starts spoiler-free:** anchors and a fleets-left bar for each row (the bar is info gained),
  so you see each game's progress, and any step back, before the ships. "Reveal guesses" shows the boats.

## Notes after the mockups (Dec 25)
- **A helper character on the screen** (a little robot head, toaster or similar, in the harbor's style), so it
  reads as a new activity with a helper, not "look at your answers". Mock it up first.
- **The final bar has two parts:** fleets left, and spots locked in (0/5 to 5/5, the spots that would glow).
- **Harbor log: the Review button stays** under each finished Open Sea game.
- **A clear way out:** "✕ Back to the game" (or "Back to Harbor log") at the top of every step, and Done at the end.
- **Cozy and positive, not like WordleBot's "there were better guesses".** The words teach the idea that a row
  doesn't have to try to win: guessing ships you think aren't there can narrow the fleets more. Before writing
  the words, play through a few games and read them together.
- **Many rows wrap the step bar on a phone** (a Keep trying game has up to 10 rows). Settle with the screens:
  one scrolling line, or "Row 3 of 10" with arrows.

## Step 0, done Dec 25: the navigation and stubs
- Results (This game card): "Review with the pilot", Open Sea games only. Harbor log: Review under finished Open Sea
  games. Both open the `training` view in App; Back returns to where it was opened.
- `TrainingScreen` with Back, the step bar, Back / Next and Done; each step shows stub cards titled with what goes
  there. `useTraining` loads the saved game (a game not saved on this device says so).

## Step 0b, done Dec 25: the shell (outside in)
- Every step has its real containers in the real layout, with placeholders ([…] and —): Summary; each row (two
  boards, row notes, the helper's picks, Comparing our guesses); Same opener; Our solutions (anchors and two-part
  bars first, Reveal guesses). Your board shows your real rows; the helper's rows are empty until the math.
- Stepping: Back / Next, the step bar (one line that scrolls and keeps the step in view), left and right arrow keys,
  Done at the end. A new step scrolls back to the top of the review if you'd scrolled past it. Screen readers hear
  "Row 2, step 3 of 13".
- Picking up where you left off: only the most recent review, while the page is open; any other game starts at
  Summary (a review from days ago shouldn't open halfway through).
- Phone upright: the rotate card on board steps; "Compare here instead" shows tabs (You | helper).
- Harbor log: Review only for Open Sea games whose board is saved on this device.

## Step 1a, done Dec 26: every fleet, and what's certain
- `rules/solver/fleets.ts`: every fleet (7,776), clues (a row, a Lookout's ship out, a spyglass's pinned ship), the
  fleets left, how a guess splits them, its worst case and its average. Its fast scoring is checked against the game's.
- `rules/solver/knowledge.ts`: what every fleet left agrees on (spots known, "at least 1 red", ships ruled out), and the
  row each spot became known.

## Step 1b, done Dec 26: the helpers, and the worker
- `rules/solver/helpers.ts`: each helper's next guess from the clues so far (rows and hints). Openers keep their shape,
  with colors and order from the date. The pilot: the guess whose worst case is smallest. The mapmaker: the guess that
  tells the most (in bits). The ferry captain: of the fleets that still fit, the one whose worst case is smallest. Ties
  go to a guess that could be the fleet.
- Every game on all 7,776 fleets, played once on Dec 26 (about 17 seconds each; too slow for every build, so the unit
  test plays a spread of fleets):

  | Helper | Average | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
  |---|---|---|---|---|---|---|---|---|
  | The pilot (Knuth) | 4.88 | 1 | 4 | 103 | 1,625 | 5,127 | 916 | 0 |
  | The mapmaker (Explorer) | 4.77 | 1 | 11 | 120 | 2,020 | 5,122 | 500 | 2 |
  | The ferry captain (Steady) | 4.89 | 1 | 19 | 228 | 1,720 | 4,476 | 1,316 | 16 |

  The pilot never needs more than 6. The mapmaker wins on average but twice needs 7; the ferry captain, 16 times.
- `data/solver.ts` and `data/solverWorker.ts`: `askHelper` sends the ask to a Web Worker (the pilot's row 2 takes up to
  half a second), keeps answers while the page is open (stepping back and forth asks the same things), and works the
  answer out on the page where no worker can start (tests). Not used by a screen yet: that's step 3.

## Step 1c, done Dec 27: when each hint came
- The saved game keeps `hintLog`: each Lookout (`out`) and spyglass (`pinned`) with `row`, the number of rows logged
  before it (0 = before the first), in the solver's clue shapes. A Replay carries them in at row 0.
- The save code keeps them; games saved before this have no log, and the review counts their hints as known from
  the start (and says so).

## Step 3, part 1, done Dec 27: the helper's rows from your clues
- `rules/solver/fromGame.ts`: the clues you had before each row (your rows, plus each hint from the row it came on;
  an older save's hints count from the start), and the day's fleet.
- `useTraining` asks the worker for the helper's pick at every row up to the one shown, and keeps each answer while
  the page is open. The helper's board shows those rows, scored against the day's fleet. Screenshot:
  docs/mockups/training-pilot-picks-built.png.

## Step 3, part 2, done Dec 27: fleets left
- `leftAfter` in fromGame.ts: the fleets that still fit after a row (the clues before it, plus that row and its marks).
  Hints used after a row count toward the next one. Fast enough to work out on the page (no worker).
- Shown after each row on both boards ("58 left"), in the row notes' Fleets left column, and as "Fleets left,
  actual" in Comparing our guesses. Screenshot: docs/mockups/training-fleets-left-built.png.

## Step 3, part 3, done Dec 27: what's now certain
- After each row, on both boards: a ship whose spot every fleet left agrees on glows (pale gold, an inset gold ring
  and a soft glow; moonlight at dusk and in Storm); a ship surely in the fleet with its spot still open gets a dashed
  ring; a ship in no fleet left dims. `slotMarks` and `knownLine` in knowledge.ts.
- Screen readers hear it after each row: "Known: Yellow fisher in spot 1. At least 1 Purple junk. Ruled out:
  Coral yacht."
- A row that leaves only the fleet says "found" instead of "1 left" (as in the mockups).
- Screenshot by day, dusk and Storm: docs/mockups/training-glows-built.png.
- Still to do in the look pass: the review's own text at dusk is too faint (the screen has structure only so far).

## Step 3, part 4, done Dec 27: the helper's whole games
- `playGame` in data/solver.ts: a helper plays the day's fleet to the end, asking the worker row by row, with your
  hints at the rows you used them (`cluesFor` in fromGame.ts takes any game's rows). From scratch, or after your row 1.
- Same opener: the helper's game from your row 1, with the line "From there, Knuth needed 5 steps in all."
- Our solutions and the Summary: the helper's own game and its steps ("You found it in 4. Knuth needed 5.").
- The no-spoiler bars are real: the first is how far the clues have narrowed the fleets (information gained, 0 to 1),
  the second the spots known (gold).
- "found" now means the row that is the fleet; a row that leaves one fleet without being it says "1 left".
- Screenshots: docs/mockups/training-opener-built.png, training-solutions-built.png.

## Tidy, done Dec 27
- Each row's numbers (fleets left, what's known) are worked out once, when the row arrives (`reviewRow` and
  `reviewRows` in fromGame.ts), and kept in useTraining; the screen only reads them.
- The boards take the number of spots from the game instead of a fixed 5.

## Step 4, done Dec 27: the numbers and the words
- `rules/solver/stats.ts`: a row's field (every guess weighed against the fleets left before it: the best and worst
  average, and the helper's top 3 picks) comes from the worker; row 1 with no hints weighs one guess per shape, so it's
  quick. A row's numbers follow from it: skill (0 to 99, from the worst guess's average to the best's), luck (0 to 99:
  the chance the clues would have left more; 50 is usual), fleets left expected and actual, the chance it was the
  fleet, and information gained.
- `rules/solver/explain.ts`: the fact line ("Five different ships. You kept three ships from row 2 and tried no new
  ships. It ruled out the coral yacht. 2 fleets left (it could have left up to 17)."), hint lines ("Lookout: the coral
  yacht ruled out, 266 to 120 fleets."), tips, "you could have known", the Summary line, and luck.
- Luck is framed kindly: it's named only when the helper was luckier by more than 5 on average (the helper's lucky
  row, or else your unlucky one). When you were the lucky one, nothing is said.
- Comparing our guesses: skill, luck, fleets left expected and actual, chance it was the fleet. "Steps still to go"
  was dropped: it needs the helper to play on from every row.
- Screenshot: docs/mockups/training-numbers-built.png.

## Real treasures, done Dec 27
- `treasuresFor` in rules/treasures.ts, always against Knuth's own game (with your hints at the same rows), whichever
  helper you compare with. Only a game that found the fleet earns any:
  - pearl: fewer guesses than Knuth; coral: the same number;
  - conch (Nothing wasted): every row was a fleet that still fit the clues before it;
  - sea glass (Sharp eyes): once a spot was certain, every later row kept that ship there, and at least one spot was
    certain before the last row.
- Opening a review collects them (data/chest.ts, `fog:chest`: each game's treasures, kept once, so reviewing again
  never counts twice). The end card shows what this game found; the chest in the top bar counts everything.
- Not yet in the save code (docs/LATER.md).

## The diver and the orca, for real (Dec 27)
- Once an Open Sea game's fleet is shown (won, or lost and revealed), Knuth plays the same fleet in the worker
  (useHarborCast). The diver comes to that harbor, a loss's too; the orca comes when you needed as few guesses as
  Knuth, or fewer.
- The diver's note says what's waiting ("You beat Knuth today! Take a deep dive to collect your pearl and sea
  glass.") and has a "Take a deep dive" button that opens Training. A note with a button stays twice as long; keyboards
  get the deep dive as its own button in the harbor's list.
- Treasure already collected (in the chest) isn't mentioned again.
- Animal lanes against the diver's rock, checked by script in both frames (each animal's lowest point against the
  rock's foot): all sit in front, except the dolphins in the tall frame, nudged down 12 to pass in front. The whale
  still covers her (the big show shoves everything aside). Screenshot: docs/mockups/diver-note-built.png.
- Still to do: the orca's own move (her fin cutting the water), in the look pass.

## Board and cards, cleaned up (the designer, Dec 27)
- "Left" heads the fleets-left column once, beside each board's title; each row holds only its number (or "found") in
  a fixed width for up to 6 characters, so the ships, anchors and board stay the same size whatever the number.
- The helper's top picks are gone from the row steps (moved to trash/): its board already shows its pick, and Our
  solutions shows how it plays. The row notes and Comparing our guesses now sit side by side.

## Long games (the designer, Dec 27)
- Nothing shrinks: every row keeps its size and the page scrolls. Stepping to a row below the screen scrolls just
  enough to show it; past that, scrolling is the player's. Checked on a 10-row lost game, phone held sideways
  (docs/mockups/training-long-game-built.png).

## The screen's weight (Dec 27)
- useTraining was doing six jobs; it's now four small hooks, each with one: useTraining (the game, the steps, the
  helper; puts the rest together), useHelperRows (the helper's picks and whole games), useRowScores (the fields and
  each row's numbers), useTreasures (Knuth's game, the treasures, the chest). Same results, checked in the browser.
- The look pass and the thinking state: mockup docs/mockups/training-look-pass.html, waiting on the designer.

## The review, ready before it's opened (the designer's idea, Dec 27)
- When an Open Sea game ends and its harbor plays, the worker gets the pilot's review ready (`warmReview` in
  data/solver.ts): his own game, every row's field, his pick at every row, and the same opener, in the order the
  review shows them. The asks match the review's exactly, so opening it finds the answers kept: in the test game,
  the Summary and every row were ready in under 30 ms (before: about 0.6 s for the Summary). Kept while the page is
  open; the other helpers are still worked out when picked.

## The orca's move (the designer, Dec 27)
- Both ideas, taking turns with the day's animal: while it swims, only her fin shows, zipping back and forth along
  the surface with a wake; on her turn she swims in and leaps high enough to reach the sky, with a white splash going
  out and coming back in. Her tail keeps rocking. Mockup: docs/mockups/training-look-pass.html, part 4 (round 2).

## The look, built (the designer's picks, Dec 27)
- Solid cards: boards and tables are cards like the rest of the game (styles/skin/parts.css); dusk cards stay light,
  so the faint dusk text is gone; the steps and lines on the page take the page's text color.
- The helpers are drawn (art/Helpers.tsx: the robot pilot, the buoy ferry captain, the toaster mapmaker), beside
  their name in the top bar; their light blinks while they're working out the step shown (rarely, with the review
  ready ahead of time).
- A phone held upright: everything stacks (your board, the helper's, Your stats, Comparing our guesses). The rotate
  card and the tabs went to trash/.
- The column heading says "Possible fleets left".
- Screenshots: docs/mockups/training-look-built.png (day, dusk, Storm), training-phone-upright-built.png.
- The orca's move, built: on her turn she swims across and leaps into the sky halfway over (a splash out, a splash
  back in); on the day's animal's turn only her fin zips back and forth along the far water with a wake. The leap's
  height comes from her lane and the horizon, so it reaches the sky in both frames. Reduced motion: she just swims
  (no leap, no fin). docs/mockups/orca-leap-built.png.

## The order to finish (the designer, Dec 27)
1. Tidy. 2. The numbers and their words (skill, luck, the rest). 3. Real treasures and badges. 4. The diver and the
orca. 5. The look pass. 6. The screen's weight, and the thinking state. Then the func-check, after playing it.
- Thinking state ideas: the blinking light on the helper's character (liked). Another idea, maybe too much: borrow the
  fog card, gray fog ships changing while the helper thinks, then the fog parts to show its row.

- Next (step 4, the words): skill and luck, the fact lines, tips, "you could have known", the helper's top picks.

## The helper characters (Dec 26; docs/mockups/training-helper-characters.html)
- One character for each helper, each in its hat: the **robot head** is the harbor pilot (Knuth, navy cap), the **buoy**
  is the ferry captain (Steady, white cap), the **toaster** is the mapmaker (Explorer, explorer's hat). Their light
  (antenna, lamp, toast) blinks while the worker thinks; no blinking with reduced motion.
- **The diver** is the way in from the harbor, a "deep dive": after the day's Open Sea is finished she bobs up in the
  harbor; her tap note says "Take a deep dive: see how the pilot would play today's Open Sea", and the note opens
  Training. A third way in, beside the results button and the Harbor log. She gets the tap ring on the first days.
- **After a loss too** (Dec 27): she comes after any finished Open Sea game, won or lost, but only once the fleet
  has been shown (a lost game with the fleet still hidden could still Keep trying, and the review would give it away).
  Same rule as the results button.
- **Where the diver goes** (Dec 26): behind her own small rock at the foot of the lighthouse cliff, in the near
  water (wide frame about x 84, y 322; tall about x 58, y 420). The rock is still (rocks don't bob); she bobs gently,
  one glove on the rock, the other arm waving. The rock's foot is a wavy edge with a few ripple lines, so it sits in
  the water. No body below the rock, no coral (put aside). Placement shown in a screenshot drawn by script on Dec 26.
- **Depth with the animals** (Dec 26): lower on the screen is nearer, so it's drawn in front. Most swimming
  animals pass lower than the rock's foot and swim in front of her. When building, check every animal lane where it
  crosses the rock; a lane farther back than the rock's foot that would overlap gets nudged (or the rock does).
- **Contrast** (the buoy's white blended in): every character has a thin rim, dark blue (#3D5A80) on light
  backgrounds and pale (#E6EEF5) on dark ones, so each passes 3:1 on day, dusk and Storm, cards and harbor. The day
  harbor is the closest (3.3): recheck against the real water where the diver sits when she's built.

## Built Dec 26: the harbor's visitors, and stubs of the end card and the chest
- The orca (art/Orca.tsx) takes turns with the day's animal on its path, orca first (layout.ts: orcaPlace,
  sharesOrcaPath; animations.css: harborSwimTurn); an animal that doesn't swim across, or the whale, lends her the
  shark's lane. Tap her: why she came. The diver (art/Diver.tsx) peeks from her still rock by the lighthouse, waving;
  tap her: the deep dive. Both are in the cast (HarborCast: orca, diver) but never set yet: the preview shows them
  (?harbor=shark&game=sea&orca=tie&diver). Setting them for real needs Knuth's game with your hints (steps 1 and 3).
- Still to do for the harbor: the orca's own move (her fin cutting the water); the diver's note opening Training;
  checking each animal lane against the diver's rock (only the shark's lane was looked at).
- Stubs (made-up data, marked STUB in the code): the end card's treasures (found ones bright, the rest faded, the
  "Come back" line) and the treasure chest in Training's top bar with its shelf (art/Treasures.tsx,
  rules/treasures.ts, screens/training/TreasureShelf.tsx).

## The helper's opener (Dec 25)
- Every fleet is equally likely (each spot is any of the 6 ships, no repeat limit), so only an opener's shape matters
  (e.g. two pairs and a single), not its colors or order. Worked out Dec 25: of the 7 shapes,
  Knuth's best is two of one ship and three singles (worst case 1,303 fleets left); two pairs and a single is best on
  the usual case (about 856 left; rechecked by test Dec 26), so the Explorer opens with that.
- The helper keeps its best shape, but its colors and order change with the day (picked from the date, the same for
  everyone that day and every time you reopen that review). So nobody learns "it must be purple, purple, yellow...".
- A tip can say so once: any colors work; the shape is what helps.

## "How the pilot thinks" (Dec 25)
- A small info button beside the helper menu opens a plain-English card on how that helper picks its guesses
  (Knuth, Steady, Explorer each get their own). Draft words in the chat of Dec 25; read together in the words step.

## The smaller items (done)
Mockup: docs/mockups/training-small-items.html.
- Back and Next arrows at the end of the step bar (StepBar.tsx), named for screen readers ("Next: Row 3").
- Your rows are buttons to their step (a button fills the row, under the hint slots).
- Hint slots (game-pieces/HintSlots.tsx, rules/hintCount.ts): two small slots at the end of each row, with the tray's
  Lookout and Spyglass icons and a count past one; tapping shows "You used 3 spyglasses on this row." On the review
  boards and the finished board, only in games that used hints. The finished board's end column widens for them
  (--trail-extra), and the fog line above uses the same columns.
- Hints and the score: the Summary has its own line ("Hints: 1 Lookout, 3 spyglasses"); skill stays as it was.
- The helper's board on a row step works like WordleBot's (rules/nextRow.ts): your rows so far, copied and softer, then
  its pick for the next row, dashed, with a line saying what kind of row it is ("could be the fleet: one of the 2
  fleets left, a 1 in 2 chance" or "a row to learn more"). Once one of its picks is the fleet, its board stops there
  ("Knuth would have found it on row 6"), and Comparing our guesses says "Already solved on row 6" in its column.
- A row that told nothing new shows "No new info" in place of skill 0, and its fact line says it left the same fleets.
- Lighter ship slots in Storm (--review-slot).
- Our solutions: Reveal guesses sits right under the result card, overlapping its edge; the result line is centered.
- The finished board has "Review with Knuth →" (Open Sea games).

## Row steps and Our solutions, open (done)
Mockup: docs/mockups/training-solutions-open.html.
- Row steps show your numbers only. "Comparing our guesses" is gone (moved to trash/): the helper starts again from
  your clues each row, so its numbers for a row you already played say little. The helper's next row says how far it
  would narrow the fleets ("It would narrow the 28 fleets left to 1"), which is the information it reveals.
- Our solutions hides nothing: both whole games show their ships. Under them, the race to the fleet (RaceCard.tsx):
  fleets left after each row, as a bar that shrinks, and spots locked in, as blocks; real tables for screen readers.
- The Summary keeps the helper's skill, luck and guesses beside yours.
