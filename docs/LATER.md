# Later: agreed, not now

Things we decided to do, but not yet. Newest first. Take items off when they're done.

## During CSS step 5 (as each piece is fixed)
- The `:root ` prefixes (about 60 rules) came from turning dark-only rules into variables. When a piece is restyled,
  drop its prefix if the checks agree.
- `.end-card` has `background: var(--end-card-bg)` (daylight: --paper). Dialogs have no card style yet, so this is the
  one place the daylight look will change once `.dialog__card` is styled. Check it then.

## After the data refactor
- **CSS:** organize, fix and update the CSS to work with the rebuilt HTML (notes in REBUILD-PLAN.md, "Notes for
  the CSS steps").

## After the rebuild is tested (a week or more, on the web version)
- **Config files:** bring the real `package.json`, `tsconfig.json` and `vite.config.ts` into this copy, so checks run
  on the real toolchain (real vitest and real React types instead of stand-ins). The data refactor doesn't touch them.
- **One copy of the code:** a private repo as the single source of truth, with changes delivered as branches or patches
  instead of pasted code and zips.
- **Testing tools in the repo:** a `tools/` folder with the functional, HTML and accessibility checks, and one
  command (`npm run check`) that runs types, tests and all the checks. Then CI on every commit.
- **Lint rules that guard the structure:** import boundaries (rules can't import data, data can't touch the page),
  React's hooks rules, and Prettier.
- **Comments:** update every comment to describe what the code is, not its history ("renamed from", "moved
  unchanged", "was written out by hand"). History belongs in commit messages. There are about 40 of these.
- **README.md:** its "How it's organized" section still describes the old folder layout.

## When the rebuild goes to Devvit (after judging, Dec 16)
- The Reddit store for the new save layout: a cache in memory, plus a save outbox that retries, plus a visible save
  status (DATA-MODEL Part 6, c and d). The game logic doesn't change: it already runs on the `SaveStore` interface.
- Server: write-once saves (`hSetNX`), a check on what it's given, `today` sent from the server, and `/result` counted
  as one step (DATA-MODEL Part 6, "The server").
- The welcome card was `IntroModal`; the wrapper needs the new name `WelcomeCard`, or an alias.
- Retire `reddit-api.ts`: the Reddit version becomes `data/api.ts` + a Reddit store.
- Delete `data/legacy/` (the old api, kept only to compare against) once both testers' saves have moved cleanly.

## Cozy pass (Karo, Dec 6: "the old version felt more cozy") — first round done Dec 6 night, see COZY-PASS.md
- Compare the old build and the new one side by side, same game states, and name what's different before changing
  anything. Suspects: the drifting clouds over the fog card (their position/size was layout, so the carry-over
  dropped it), blank gaps from the fixed heights, fresh sizes/spacing that are roomier than the old hand-tuned ones,
  and soft glows or corners on parts that were renamed. Karo will drop more notes here as she plays.
- The "old" to compare against is the version submitted to Reddit (the Dec 4 zips, last: 2026-12-04-wincard).
  Exception: the desktop tray beside the board (mockup B) is new on purpose; keep it, don't compare it back.

## Harbor log (Karo, Dec 6, from playing on Reddit)
- **Unsolved jumps to the nearest week with an open game.** Today "Unsolved" only filters the week on screen, so
  a new week shows "All clear this week" even when older weeks still have unplayed games. Picking Unsolved (and
  the week arrows while it's on) should go to the closest week that has at least one unplayed game.
- With nothing to show, the empty ledger page is drawn as a thin strip above "All clear this week". It should
  look like a blank ledger page instead (Karo): full height, ruled lines and margin line, with "All clear this
  week. Every fleet found." written on the page.

## From the outside code review (Dec 6)
- **Before the Reddit/server version:** when the store can't hand a saved game over right away (no `peekGame`),
  show a loading state and keep the board inert until `loadGame` resolves; otherwise a server answer could replace
  moves the player already made. Same for the welcome-card decision in App.tsx: decide before the game is playable.
  (The web version is fine today: `peekGame` is synchronous.)
- `rules/game.ts` imports `testGame` / `trialAnswers` from `dev/flags`: pass answer overrides into puzzle
  generation (or wrap it above `rules/`), so `rules/` is pure again.
- Pop-ups: the page behind could also be made `inert` while one is open (focus is already held inside and returned).

## Gameplay (Karo, Dec 7)
- Let ruled-out ships be played again. Today the Lookout greys a ship out and its button can't be tapped
  (ShipPicker `disabled={disabled || out}`, reducer PICK_SHIP returns early on `ruledOut`). Players use ships they
  know are out on purpose: as filler to test where the others go, or in row 1 to call up the No match plane.
  Keep the crossed-out look so it still reads "not in the fleet", just tappable. Same change on Reddit later.

## Data, smaller items
- `FLAG_TAP` (dev/flags) is imported by Board, NotesDialog and useFogNotes: move it to config, so `dev/` can be left
  out cleanly.
- `rules/game.ts` reads `MAX_REPEATS`, `NEW_GAME_TIME` and `NEW_GAME_ZONE` from `data/config.ts`. Move those game
  rules into `rules/` (check the Devvit wrapper's imports first).
- `docs/archive/console-streak-testing.js` writes the old v1 keys, so it no longer works with v2 saves. The address
  add-ons in TESTING.md do everything it did.
- Settings as one shape (DATA-MODEL 5.3): `fog:prefs` + the plane's two keys → one versioned `fog:v2:settings`.
- "Hints" means two things (Lookouts vs. Lookouts + Spyglass points). Pick one name for each.
- One top-score constant (`MOST_GUESSES_TRACKED` and `LADDER_TOP` are both 8).
- `Badge.kind` as `BadgeKind`, not a plain string.
