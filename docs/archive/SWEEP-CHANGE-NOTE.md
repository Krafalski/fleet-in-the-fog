# Sweep change note (Dec 2 night) — for the Devvit chat

**api.ts: not changed.** No hand-copy into reddit-api.ts needed.

Copy these game files into src/client/fleet/ (same paths):

- Boat.tsx
- Compass.tsx
- theme.css
- app.css
- components/TopBar.tsx
- components/DayPanel.tsx
- screens/GameScreen.tsx
- screens/HarborLog.tsx
- screens/Fleet.tsx
- game/dates.ts (new `weekdayLong`, used by the ledger)

Dec 3 add-on (already inside TopBar.tsx, app.css and HarborLog.tsx above):
- Top-bar icons 22px → 26px (every IconButton, including the ✕). Header height unchanged (56px).
- Harbor log page-turn: on ←, →, or This week, the rows slide in from that side (860ms; still for Reduce
  Motion). The new week appears once its results have loaded, so no "Play →" flicker.

Dec 3 quiet mode (api.ts still unchanged). Copy these, same paths:
- app.css, App.tsx, prefs.ts, tips.ts (NEW), components/DayPanel.tsx, components/TopBar.tsx, screens/Fleet.tsx
What it does: explanation lines (mode line, "X ships are out in the fog", the fleet page's section notes,
Practice's "Feedback" word) show for a player's first 4 wins, then fade out but keep their space. The share
key on the results waits until Copy result is pressed, then stays for that board. Fleet → Settings has a
Descriptions on/off card. Wins come from api.loadStats() (App on start, and Fleet when it opens), so if the
wrapper has its own App, it can skip the App.tsx call: opening the fleet updates it too.

Dec 3 scroll fix: App.tsx scrolls to the top whenever the screen changes (game / fleet / harbor log), so the
lighthouse no longer opens the fleet partway down. If the wrapper has its own App, add the same line there:
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [view]);

Dec 3 SAFE PASSAGE — **api.ts CHANGED** (hand-copy into reddit-api.ts):
1. `DayStats` gains an optional `won?: number` (how many players found that board's fleet).
2. `Stats.you[mode]` gains an optional `played?: number` (finished games, won + lost).
3. In loadStats, after the `if (solved.length) {...}` block, add:
   stats.you[mode].played = results.filter((r) => r.mode === mode && (r.status === 'won' || r.status === 'lost')).length;
   (reddit-api.ts: count the same way from wherever it reads the player's results.)
4. Server: the day stats should also return `won`. Losses count in `players` but add nothing to `average`.
   When nobody has won yet, return { average: 0, players, won: 0 }: DayPanel shows the Harbor score as "–" and
   "0% had safe passage (0 of N)". (DayPanel never shows NaN: no finite average, or won = 0, means "–".)
Game files: components/DayPanel.tsx (results line, shows only when `won` arrives), screens/Fleet.tsx (Safe passage
row under the averages), app.css. Both fields are optional, so nothing breaks before the server sends them.

Dec 3 pre-freeze fixes (api.ts unchanged): screens/GameScreen.tsx, app.css
- Replay on daily games always asks "Are you sure?" (double-tap shortcut, DOUBLE_TAP_MS and lastReplayTap removed).
- .board no longer has max-height/overflow: the page does all the scrolling. On phones the current row scrolls to
  just above the ship tray, and Log guess pins to the top once a long board scrolls past it. Narrow phones
  (<380px) get tighter Open Sea spacing so the third dot column is no longer cut off.

Dec 3 freeze bug fixes (api.ts unchanged): screens/GameScreen.tsx, components/DayPanel.tsx, screens/Fleet.tsx,
theme.css, app.css
- One end screen: daily games no longer open the "Fleet found!" popup; they end on the results card (Keep trying /
  Reveal are on it after a loss). Practice keeps its popup. Focus moves to the results heading so screen readers
  announce the result. If the wrapper or any script looks for `.end-card` after a daily game, it won't find it now.
- Open Sea "not in the fleet" dots: darker steel (3.3:1) in daylight; dusk unchanged. The legend dot matches.
- Fleet: the space held for a creature's note shows "Tap a creature to see it here" until one is tapped.

Dec 3 seahorse (api.ts unchanged; one-time freeze exception, approved before launch):
Creature.tsx, components/RepairCard.tsx, screens/Fleet.tsx, components/DayPanel.tsx (comment only)
- New pink seahorse at score 8+. Ladder is now seahorse 8, seal 7, turtle 6, octopus 5, shark 4, manta 3,
  beluga 2, whale 1 (shore to deep sea). Sightings are stored by score, so no saved data changes.
- The streak-repair rescuer is now the plain dolphin (the nurse-hat 'medic' drawing is no longer used).
- Also: creature drawings now carry class "creature creature--color/locked" (for the dusk glow in app.css).

Dec 3 harbor waves (app.css only): a small wave under every boat in the fleet harbor (.harbor__boat::after),
pale sea-green by day, moonlight at dusk.

Dec 4 PHONE DOCK (api.ts unchanged): screens/GameScreen.tsx, components/DockIcons.tsx (NEW), components/Board.tsx, app.css
Phones (under 700px wide) only; desktop unchanged.
- One dock pinned to the bottom: Options (⋯) · Lookout (binoculars, +1) · Spyglass (+2) · ✓ Log guess, above the ship
  buttons. The top Log guess and the Lookout/Spyglass/Options row under the board are hidden on phones.
- In Practice the dock's main button also becomes Keep trying / New game, and Reveal appears after a loss.
- Open Sea rows slimmer on phones (not Practice's "Under each ship"), so all 10 rows fit with the dock.
- Daily games on phones: the anchor key sits above the fog card; the fog card sits right over the board with its
  ghost ships lined up over the ship columns, and a small score tile above the row numbers.
- Practice on phones, once a game is over: the dock shows New game, and the ship buttons give way to
  Today's Bay · Harbor log · Your fleet (the Keep playing section below is hidden on phones).
- All screens: the game buttons get icons (binoculars Lookout, line Spyglass, ⋯ Options, ✓ Log guess).

Notes for the wrapper:
- TopBar has a new optional prop `onToday` (shown on past days). The wrapper's IntroModal, .intro__play,
  .intro__date, dateKeyFor and THEME are unchanged.
- DayPanel has a new optional prop `onShowGuesses`; the "Next" banner at the top of the results is gone
  (its job moved into the results' NEXT button).
- Boat svgs now carry data-boat="<look>" (used by dusk CSS).

Still Devvit-side (not in these files):
- Item 1: How to play won't scroll on the splash (inside the game it scrolls fine).
- Item 15 clean-up before submitting: version pill + its script/CSS, data-save lines and console.info in
  reddit-api.ts, the [save] server logs.

## Practice on phones matches the daily games (Dec 4)
- Files: `screens/GameScreen.tsx`, `app.css`. `api.ts` unchanged.
- The size choice moves up under the feedback choice as "Bay · 4 ships / Open Sea · 5 ships" pills (phones only; desktop keeps the side buttons).
- Key above, fog right over the board, score tile on the left of the fog — same as Bay and Open Sea.
- Practice Bay with "Totals only": ships shrink slightly on narrow phones so the dots no longer spill past the edge.

## ?answer= trial games (Dec 4)
- Files: `config.ts`, `game/game.ts`, `devUrl.ts`, `App.tsx`, `app.css`, `TESTING.md`, and **`api.ts` (one line: `STORE` is `'fog-trial'` in a trial)**.
- Devvit: `reddit-api.ts` needs nothing. On Reddit the server picks the fleet and players can't add to the address, so a trial never starts there.

## Score in the number column (Dec 4)
- File: `app.css` only. `api.ts` unchanged by this one.
- Phones: the score is plain (no tile) in the row-number column, right above 1, 2, 3. Still tappable for the breakdown.

## Note-flag tip follows quiet view (Dec 4)
- File: `screens/GameScreen.tsx`. `api.ts` unchanged by this one.
- The one-time "Tip: tap a ship in a finished row…" is hidden while descriptions are off (quiet view). It isn't marked as seen, so it can still show if descriptions come back on.

## Clearer lobster note (Dec 4)
- File: `screens/GameScreen.tsx`. `api.ts` unchanged by this one.
- "A red lobster! Every ship right, every spot wrong, on your very first guess." (blue in the Open Sea; "Another…" for repeats), instead of assuming players know what an albatross is.

## Smoother end of game and streak repair (Dec 4)
- Files: `screens/GameScreen.tsx`, `components/DayPanel.tsx`, `components/RepairCard.tsx`, `app.css`. `api.ts` unchanged.
- End of a game: the board, key and ship tray fade out (0.2s) before the results come in, and on phones the fleet card glides up to its new spot instead of jumping 80px. Tapping to skip uses the same fade. Reduced motion: no glide.
- Repair streak: the card stays where it is and turns into "Streak repaired! Your streak is back to N days. ✓ Repaired", same height, so the page no longer shifts.

## One top bar on every screen (Dec 4)
- Files: `components/TopBar.tsx`, `screens/HarborLog.tsx`, `screens/Fleet.tsx`, `App.tsx`, `app.css`. `api.ts` unchanged. `IntroModal` and its props unchanged.
- Harbor log and Your fleet use the board's top bar instead of the ✕. Order: bottle (How to play), book (Harbor log) | title | lighthouse (Your fleet). Room for a settings gear on the right later.
- The screen you're on lights its icon: gold in the day look, a dark icon on a moonlit tile at dusk. On the board none is lit.
- On Harbor log and Your fleet the title is a button back to the board, and the bar stays at the top while you scroll.
- How to play's "Back to the game" now goes to the board from any screen.
- Their screen names ("Harbor log", "Your fleet") are now h2 under the bar (same look).
- Hover (mouse only): the title and every top-bar icon get the same soft glow (gold by day, moonlight at dusk). `app.css` only.

## One nav bar, drawn once (Dec 4, replaces the per-screen bars above)
- Files: `App.tsx`, `components/TopBar.tsx`, `components/RulesCard.tsx`, `components/IntroModal.tsx`, `screens/GameScreen.tsx`, `screens/HarborLog.tsx`, `screens/Fleet.tsx`, new `screens/HowToPlay.tsx`, `app.css`. `api.ts` unchanged.
- **IntroModal's props are unchanged** (the welcome card works as before). Its rules list moved into an exported `HowToPlayRules`, used by both the card and the new screen.
- App draws the one top bar above every screen, so it lands on the same pixels everywhere (checked at 320, 390, 720x600 and 1280 wide). No sticky bar.
- How to play (the bottle) is now a screen, not a pop-up: bottle lit, "Back to the game" at the bottom. Reading it still finds the silver compass.
- The line under the title: the date on the board ("Dec 4, 2026"; "Harbor log ·" removed), "Nov 30 · Today →" on a past day, "Practice waters" in Practice, blank on the other screens.

## Practice end without the jump (Dec 4)
- Files: `screens/GameScreen.tsx`, `app.css`. `api.ts` unchanged.
- Phones: at the end of a Practice game the next-step tiles (Today's Bay, Harbor log, Your fleet) now take the ships' exact place, so the dock keeps its height (it used to shrink 7px and nudge everything).
- The "Keep ships that are in the right spot" switch keeps its space (invisible) after a Practice game ends, so the page doesn't shrink 18px.

## Steady top in every mode + centered end card (Dec 4)
- Files: `screens/GameScreen.tsx`, `app.css`. `api.ts` unchanged.
- The board now starts at the same height in Bay, Open Sea and Practice (both sizes, both feedback choices), on phones and desktop: the key and the fog card have one fixed height, and on phones Practice's two switch rows became one row ("Under each ship · Totals only · Bay · 4 · Open Sea · 5") the same height as the daily games' mode line.
- End card: the ✕ is pinned to the top-right corner and takes no room; Practice wins show the animal and words as one centered group.

## Practice win card (Dec 4)
- Files: `screens/GameScreen.tsx`, `app.css`. `api.ts` unchanged.
- "Fleet found!", the animal for that score (gently bobbing; still with reduce motion), and under it a gold pill: "Solved in N", then a line per help used with its icon (binoculars: Lookouts +N, spyglass: Spyglasses +N), then the score. Phones: stacked. Wide screens: animal + pill left, title + button right.
- The pill's space is always the size of the longest pill, so the card is the same height every time.
- Results panel: dropped "Lower is better." from the score note (How to play already says it), so it fits on one line on most phones. `components/DayPanel.tsx`.
- Your fleet, under the averages: "Score = guesses + hints (Lookout +1, paid Spyglass +2)." / "Safe passage: how often you found the fleet, out of every game you finished." `screens/Fleet.tsx`.
- Icons on every button in the "Keep playing" rows: a sailboat on Practice (results panel), two little waves on Today's Bay (after a Practice game, phone dock and wide screens). New `SailboatShape` and `WavesShape` in `components/TopBar.tsx`; `components/DayPanel.tsx`, `screens/GameScreen.tsx`.
- Phones on a tall screen: the dock's dark blue carries on to the bottom of the screen (box shadow, no extra scrolling), so nothing shows under it. `app.css` only.
- Phones: the ship tray (dock) is now fixed to the bottom of the screen in every view (it used to float up on short pages). The game page leaves room for it. `app.css` only.
- Top bar, line under the title on the other screens: "Instructions" (How to play), "Play past games" (Harbor log), "Achievements" (Your fleet). `App.tsx`.
- Phones: on boards with a totals column (Open Sea, Practice "Totals only") the score sits over that column, centered on it; Bay (anchors under each ship) keeps it over the row numbers. `screens/GameScreen.tsx` (adds `fog-line--totals`), `app.css`.
- Your fleet: "Show all" is now "Still to find": only the animals not yet sighted (with the score that brings each) and the boats not yet earned, in earning order (the mystery boat stays a mystery). When everything is found it says so. `screens/Fleet.tsx`.
- Results on a past day: "Next" now goes to the next day in the same game (Nov 6 Bay → Nov 7 Bay), with this day's other game as a small link under it ("Or Nov 6 · Open Sea →"). Today is unchanged (the other game of the day comes first). `components/DayPanel.tsx`, `app.css`.
- Fog card: a shape changes every 2.4s (was 3.2s), always to a different ship, and never in the same spot twice in a row, so the drifting shows. `components/FogCard.tsx`.
- Fog card: the replaced shape now fades out slowly (1.6s) in the same spot while the new one fades in, instead of blinking out. `components/FogCard.tsx`, `app.css`.
- Dec 6: Desktop tray (CSS only, end of app.css): phone dock as a left column on wide screens; order B (hints, ships, Log guess); fog lines up over the board.
