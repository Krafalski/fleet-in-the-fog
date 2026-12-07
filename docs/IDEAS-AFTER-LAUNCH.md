# Ideas log: AFTER the contest

**CODE FREEZE since Dec 3, 2026, 11:18 am.** Bug fixes only until the contest is over.
Nothing on this list gets built before then. New ideas go here, not into the code.

A bug fix is: something that is broken, wrong, unreadable or inaccessible in what already exists.
A bug fix is NOT: a new feature, a new screen, a new setting, a new number, a restyle, new wording "because it reads better".

## Ideas

- **Month picker in the Harbor log**: tap the date range to jump to a month (skipped Dec 3).
- **Unsolved filter**: when Unsolved is on, fade the finished games in each row so only "Play →" stands out
  (reviewer's note: today's solved Bay still shows because Open Sea is unsolved).
- **Return where you were** (NAVIGATION rule 6): closing the log or fleet returns to the exact scroll spot.
- **Fleet page gaps**: in quiet mode the faded section notes leave gaps; maybe close them up on the fleet page only.
- **Community safe passage per mode** on the fleet page ("Everyone" win rate, not just yours).
- **Win rate history**: safe passage over time, best streak, etc.
- **More shore animals** (Dec 3): the seahorse took the score-8 spot (done Dec 3). The sea otter and sea urchin
  could become new rare sightings later (mockups of all three exist: an otter floating with a shell, seahorses in
  pink, blue and lavender, an urchin carrying shells).
- **Mystery rare sightings** (Dec 3, Karo): on the Rare sightings cards, hide the animal until it's sighted, so each
  card says "what could this be?" Use a placeholder (e.g. a small "?" in a dashed circle) so it reads as mystery,
  not as a picture that failed to load. The card text already says how to find it.
- **Community boat counts** (Dec 3, Karo): on Reddit, a Streak fleet boat's detail card shows how many players have
  earned that boat, e.g. "Rowboat · 412 sailors have one". Needs a server running total per boat (like the score
  totals), bumped once per player when they first earn it.
- **Back up / Restore for the web version** (Dec 3, Karo; for her mom's iPad): in Settings on the fleet page,
  (1) a save code to copy and paste (e.g. into Notes), and (2) export/import a small .json file. No server needed.
  Validate on import and confirm before overwriting. Meanwhile: "Add to Home Screen" on iPad avoids Safari's 7-day
  wipe of site data.
- **Year-two boat count** (Dec 3): "X of 21 boats in harbor" tops out at 21/21 after a year, but year-two looks
  keep arriving. At the year mark, show a second count, e.g. "21 of 21 boats · 2 of 21 year-two variants".
  Not urgent: nobody can reach it until a year after launch.
- **Fleet ✕ overlap** (reviewer, Dec 3): the sticky ✕ floats over content as you scroll (e.g. the whale's counts).
- **Log guess near the row** (reviewer, Dec 3): on phones Log guess sits above the board, away from the row you're
  filling. Partly eased on Dec 3 (it pins to the top on long boards); moving it is a layout change.

## Separate project (after rest)

- Coherent-breathing app for the recovery subreddit.

## Escaped delights (own git branch, after the contest)
- In the Practice win card: if that game had an albatross, it shows fixed in the card's top-left corner (no text); a lobster, fixed in the bottom-left corner.
- On the daily win screen: the game's albatross / lobster (and maybe other moment sightings) show up somewhere on the screen as if they escaped their container: no text, just there, so players remember the little delights from that game.

## Still to find, round two
- Add the rare sightings (albatross, lobsters, crab, nautilus, walrus…) as "?" placeholders, so players know there's more out there without spoiling what.
- Show days to go on the next boat ("Ferry · in 3 days").

## iPad / tablet layout
- Mom found the phone layout nicer than the iPad (which gets the desktop layout at 700px+). Try the phone layout on tablets too (e.g. touch screens up to ~1024px wide), with bigger boats.

## On the list (parked Dec 4 evening: rest until Monday, video only)
- Video: record, trim, add the link on Devpost (Monday at the latest).
- Devvit: `README.md` swap + `npx devvit upload` (lint step fails; skip it), then check the post still runs today's build. Never run the "revert to @latest" command playtest suggests.
- Devvit: "Log in to Reddit to keep your streak and grow your fleet." note for logged-out players.
- Devvit chat questions: account deletion; Harbor score vs Safe passage mismatch.
- Devvit: add the game files to the ESLint config so `npm run deploy` works again.
- Devvit: LICENSE.md (yours) + LICENSE-REDDIT-TEMPLATE.md (Reddit's, renamed).
- Web: LICENSE.md in the repo root; check the GitHub Pages build is green after the 2400 fix.
- After the contest: tablet layout (phone layout for touch screens up to ~1100px, with bigger boats).
- Next week: share in r/GamesOnReddit and r/Devvit; a welcome post and a how-to-play post in the subreddit.

## Desktop: what makes the phone layout better (notes for Monday, Dec 4 evening)
Why phone wins: one straight path for the eye (top bar, key, fog, board, tray); the fog mirrors the board's columns; the score sits in the board's own column; Log guess and the hints sit right next to the ships (mom: "made play a lot easier"); the tray never moves.
Desktop now: four separate zones (ship column on the left, fog centered on the page, score in its own box, Log guess as a wide bar above the board, hints below it). The eye and the mouse travel between them.
Changes, smallest first:
1. (Monday's one job) Fog over the board's columns only, same grid as the rows, score in the number/totals column. Mostly reusing the phone rules.
2. Log guess + Lookout/Spyglass together beside or under the ship column, like a desktop version of the dock.
3. Size choice as pills under the feedback choice (like phone), dropping the side buttons.
- Karo's idea: on desktop, put Log guess right above the ship tray (next to the ships, like the phone dock).
- Reddit's desktop/iPad pop-up is nearly square (screenshot Dec 4, iPad): the board runs off the bottom by row 6, and Lookout/Spyglass are below the fold. On desktop, height is the scarce thing, not width: aim to fit the key, fog, board and controls in that square frame.
- Karo's idea: hints (Lookout, Spyglass) and Options could go in a row above the fog on desktop. To decide Monday.
- Practice win card: use the stacked layout on desktop/iPad too (the side-by-side version looks scattered on iPad, Dec 4 screenshot). CSS only: delete the `@media (min-width: 700px)` block under "Practice win card" in app.css.
- Desktop/iPad Practice: the dashed Practice border runs into the bottom of the big "Solved in N! · New game" / Log guess button (Dec 4 screenshot). CSS spacing fix.
- Dec 5: Karo prefers keeping the ship tray as a side column on desktop (squarer pop-up), with Log guess on top of the tray and the fog over the board. Mock this version first on Monday; the "phone layout centered" mock felt too tall to her.
- After the contest: clean up the HTML skeleton so phone and desktop share one structure (instead of duplicate Log guess / score elements that CSS shows or hides). Contest week: CSS-only.
- Dec 5 note: the albatross is the only animal without a card (it was added before rare sightings had cards, so it never got one like the others). Monday: audit every animal and boat for the same behavior (card, hidden-until-found, note on tap, counts) and list anything that differs. Compass is fine as it is.
- After Monday's last updates: full accessibility check (keyboard play and focus order, screen-reader labels on new/moved buttons, color contrast incl. dusk, reduced motion, touch target sizes, nothing hidden that should be announced).
