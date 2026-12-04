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
