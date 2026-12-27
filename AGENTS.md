# AGENTS.md: read this first

For any AI (or person) working on Fleet in the Fog. It's short on purpose. The details live in `docs/`.
How the designer likes to work, on this project and any other: `docs/WORKING-TOGETHER.md`.

## What this is
A daily ship-guessing puzzle for Reddit, like Mastermind at sea. It's a React 19 + Vite + TypeScript web app, and the same game runs inside a Devvit app (Reddit) with a Hono server and Redis.
- **Web version:** this repo. Saves in localStorage. Every change is made and tested here first.
- **Reddit version:** a separate Devvit project. It copies the game files and swaps `data/api.ts` for its own `reddit-api.ts`. A copy is kept here as `docs/reference/reddit-api.reference.ts` for reading only.

## Rules that never bend
1. **Don't touch Devvit (the Reddit app or its server) until the designer says so.** Contest judging runs until Dec 16, 2026,
   and the live game must not change. Server changes get written and tested here first.
2. **Flag every change to `data/api.ts`, or to anything that saves**, in the change note: what changed, and whether
   the Reddit side will need the same change.
3. **The Reddit wrapper depends on these names:** `dateKeyFor`, `THEME`, the classes `.intro__play` and `.intro__date`,
   and the welcome card component, which was `IntroModal` and is now `WelcomeCard`. That rename has to be carried over when the rebuild goes to Devvit.
4. **HTML structure first, CSS last.** Don't send or change CSS while the work is about structure.
5. **One name per thing** (glossary below). Player-facing words are positive and plain.
6. **No new features while a refactor is in progress.** Ideas go in `docs/IDEAS-AFTER-LAUNCH.md`.

## How to work here
- **Go step by step.** For each step: make the change, run every check, commit, then say what changed and what to look at.
  Never say "done" before the checks have run.
- **Re-read a file before you edit it.** Don't work from memory of an earlier read.
  Summaries lose detail.
- **Data changes and screen changes go in separate commits.** Never change a test's expected answer in the same
  commit as the code it checks.
- **Small changes:** give the designer code to paste. **Big batches:** a full `src` zip and a change note.
- **Keep names and family out of anything public.** `python3 tools/checks/privacy-check.py` fails if a name or a
  family mention shows up.
- **Comments are professional.** A comment says what the code does and why, in plain words. No anecdotes (who said
  what, who tested it, on which day) unless a story is the only way to explain the code; that history goes in commit
  messages and the planning docs.
  `python3 tools/checks/comment-check.py` fails on a date or a story in a code comment.
- **Fresh-eyes reviews:** at each milestone, a new chat reviews the repo with `docs/REVIEW-CHECKLIST.md`.
- **Keep the designer's personal accounts out of anything public.** No names, usernames or links in code, commits or docs
  beyond what's already in LICENSE.

## Checks (run all of them, every step)
- Types: `tsc --noEmit` (strict, no unused locals or parameters).
- Unit tests: `npm run test` (vitest). The rules, data, model and migration tests live next to their files.
- All the check scripts live in `tools/checks/` (one-off refactor scripts in `tools/one-off/`).
- Functional checks: `func-check.js` (Playwright) runs every screen like a player would. Elements are found by role and
  name, the way a screen reader finds them, so restyling doesn't break the checks. Build first, then
  `ROOT=<build folder> node tools/checks/func-check.js`.
- HTML and accessibility checks: run on the 12 main states. Expect 0 problems.
- Address add-ons for trying things by hand (`?test`, `?fresh`, `?seed=30`, `?add-rare=all`…): `docs/TESTING.md`.

## Where things live (`src/`)
```
app/          the shell: App, TopBar, WelcomeCard, harborLight (the only code that sets light/dark on the page)
rules/        the game itself, pure functions only: puzzles, scoring, streaks, boats, repairs, dates, progress views
model/        types only (ids, game, player, views, settings), plus validate.ts (checks saved data)
data/         loading and saving: api.ts (the GameApi), store.ts, record.ts, migrate.ts, prefs, config
dev/          test switches, the Dev bar and the address add-ons (only on localhost)
art/          drawings (boats, creatures, icons)
ui/           plain building blocks (Dialog, PillGroup, InfoCard, IconButton, useScrollTo)
game-pieces/  pieces shared by more than one screen (RulesCard, KeepPlaying, Description…)
screens/      one folder per screen: game/ (board, tray, dialogs, results, hooks), fleet/, harbor-log/, help/
```
**Imports only go one way:** `model` ← `rules` ← `data` ← `screens`/`app`.
- `rules/` never imports `dev/` or React, and never touches the page. (Two exceptions today: `rules/game.ts` reads
  three settings from `data/config.ts`, and the test answers `testGame` / `trialAnswers` from `dev/flags`;
  see `docs/LATER.md`.)
- Saved data is always checked before use (`model/validate.ts`): a saved game in `data/api.ts` peekGame, settings
  field by field in `data/prefs.ts`. A save that fails is skipped (fresh board / default setting) and listed in
  the Dev bar.
- Actions that wait on the api (Log guess, Lookout, Spyglass) ignore a second tap until the first settles.
- `review-check.js`: double taps log one row; pop-ups hold keyboard focus and give it back.
- `data/` never touches the page.
- Screens get data through hooks (`useFleetData`, `useResultsData`, `useSavedGame`…), not by calling `api` from small components.

## Class names
- `block`, `block__part`, `block--variant`: what a thing **is** (fixed for its life): `game--easy`, `peg--exact`.
- `is-*`: what's **happening now**: `is-lit`, `is-holding`, `is-quiet`.
- States ARIA already says (pressed, current page, checked, expanded, disabled) are **styled from the ARIA
  attribute** (`[aria-pressed="true"]`, `[aria-current="page"]`), never a second class, so the look and what a
  screen reader hears can't disagree.
- Build class lists with `cx()` (ui/cx.ts): `cx('picker__btn', out && 'is-out')`.
- A value that changes in steps (an animation phase) is a data attribute: `data-sail="out-left"`, `data-turn="next"`.
- In today's CSS a state is written `:where(.picker__btn).is-out`: it names the owner without changing
  specificity. The CSS rebuild writes these as plain `.picker__btn.is-out`.
- On the `css-refactor` branch these names are being replaced, screen by screen, with one sensible class per
  component and nesting inside it (see `docs/CSS-REFACTOR.md`). `is-*` states and styling from ARIA attributes stay.

## Styles
- **CSS refactor in progress (Dec 18) on the `css-refactor` branch: read `docs/CSS-REFACTOR.md` first.** Where it's
  headed: a small set of shared color roles that every theme fills in, base styles for plain elements, components
  styled by nesting inside one sensible class, animations in their own file, and no BEM. It goes in phases, checked
  against the `css-baseline` tag after every step. Never on main; class names (and maybe a few IDs) change, the HTML
  structure doesn't. Until a screen is converted, the rules below still describe it.
- `src/styles.css` loads every stylesheet in one fixed order, in layers: `tokens` (theme.css) → `elements` (styles/elements.css: the page and
  every plain element, in this game's look) → `app` (app/app.css) → `components` (one file next to each screen or part) → `dev`. A later layer always wins;
  inside a layer, specificity first, then the later file.
- New CSS goes in the file next to the code it styles.
- **Use the roles and scales in theme.css** (Dec 18): text on a card is `--text`, text on the page is
  `--text-on-page` (they differ at dusk: mixing them up is how dusk bugs happen); sizes come from `--fs-*`, `--lh-*`,
  `--fw-*`, `--radius-*`, `--space-*`, and shadows from `--shadow-card`, `--shadow-lift`, `--ring-*`, `--glow-*`.
  A raw number is fine only where it fits something exactly (say so in a comment).
- **Every color is a variable from theme.css; no raw colors anywhere else.** theme.css has the palette, then the
  "parts": one name per job (`--picker-bg`, `--text-on-page`, `--log-today-wash`…), each with a daylight value in
  `:root` and, when it differs, a dark value in `[data-look="dark"]`. **No other file has a dark-look rule.**
  A new theme or look only changes theme.css. `css-check.py` fails if a raw color or a dark rule shows up elsewhere.
- Some rules start with `:root ` (e.g. `:root .topbar svg`). That keeps the specificity the old dark-only rule had, so
  the same rule still wins. Leave it until that piece is restyled; then a plain selector is fine if the checks agree.
- **Things that never move** (Dec 6): the nav bar's height on every screen; where the board starts; where
  the tray sits (phone and desktop), whatever the game, mode or moment. Fixed heights are theme tokens
  (--topbar-h, --head-h, --fog-line-h); `steady-check.js` measures 9 game states + 3 screens on phone and desktop
  and fails if any of them moves, if content spills out of a fixed-height region, or if the fog's hidden spots
  aren't right over the board's spots.
- **Layout vs look:** each component file holds layout (bones). The look lives in the `skin` layer:
  styles/skin/carried.css (carried over from the first CSS by tools/skin-extract.py) and styles/skin/parts.css.
  Colors are always theme.css parts.
- **Board columns:** the fog line and every board row share `--board-cols` (row number · ships · totals) and
  `--slot-w`, set once in screens/game/board/board.css. Change sizes there, never per screen width.
- Checks for any CSS change: `python3 tools/checks/css-check.py` (raw colors, dark rules, unclosed or stray braces), and
  `visual-check.js` (68 pictures: 17 states × phone/desktop × day/dusk; `LOOKS=storm` or `LOOKS=light,dark,storm` for the Stormy night look) compared with `visual-diff.py` (changes a person
  can't see are ignored), and `style-diff-all.sh` / `style-diff.js` (every element's computed style, old build vs new,
  10 states × day/dusk × phone/desktop) when a change is meant to be invisible. A run that can't finish says
  "FAILED TO RUN", never 0.
- **Every animation lives in `styles/animations.css`** (Dec 18): keyframes and the rules that play them, in the skin
  layer each came from, grouped Animals / Boats and ships / Other. New animations go there too. The "come alive" moves
  were first written by a throwaway script; edit them by hand. Each rule starts with one
  `:is(…)` list of the places a move plays: the real places first, then four TEMPORARY preview places (Your fleet) to
  remove once the designer has reviewed the moves.

## Saved data (details: `docs/DATA-MODEL.md`)
- **Save facts, work out the rest.** Each fact gets one key and is written once, with `setOnce`. Streak, wins, boats due,
  golden Spyglasses left and repairs in hand are worked out by the pure functions in `rules/progress.ts`.
- **Loading never writes.**
- **Keys:**
  - Facts: `fog:v2:<kind>:<id>`, for example `fog:v2:result:2026-11-30:easy`.
  - Games in progress: `fog:game:<GameKey>`.
  - Settings: `fog:prefs`, `fog:planeChoice`, `fog:planeFlights`.
- **Old saves are moved once** by `data/migrate.ts`. The move can run twice, or stop halfway, and the result is the same.
  It never deletes the old keys, so they stay as a backup.
- **Every saved value is checked** (`model/validate.ts`) before the game uses it. A bad value is skipped. It never crashes the game.
- **Never call `new Date()` in data or rules.** Today's date comes from `data/today.ts` (later, from the server).

## Glossary (code name: what players see)
| Code | Players see | Notes |
|---|---|---|
| `easy` / `hard` (Mode) | Bay / Open Sea | Kept as easy/hard in code on purpose (DATA-MODEL, Decided) |
| `bay` / `sea` (Track) | Bay / Open Sea | The boat-look tracks; `trackFor(mode)` converts |
| `practice-easy` / `practice-hard` | Practice | Never recorded |
| `DateKey` `'2026-11-30'` | the puzzle day | `GameKey` = `'2026-11-30:easy'`; `StepKey` = `'canoe:sea'` |
| result (`DayResult`) | a day in the Harbor log | The first finished try counts, forever |
| `playedOn` | | The day it was really played. Only same-day games count for streaks and boats |
| Replay | Replay | Same board again; doesn't count |
| Keep trying | Keep trying | After a loss; the result stays the loss |
| Lookout (`hintsUsed`) | Lookout | +1 to the score |
| Spyglass / golden Spyglass | Spyglass | Golden = free, 2 per streak boat |
| badge / boat (`BADGES`) | streak boat | Ghost ships come from losses |
| step / look (`STEPS`, `StepKey`) | a boat's look | Bay / Open Sea, year 1 / year 2 |
| admiral (trophy) | Fleet Admiral cup | Every boat in all four looks |
| sighting | rare sighting | albatross, nautilus, crab, hermit crab, lobsters, walruses, barnacle, starfish, sand dollar |
| animal (creature) | animal sighting | Given out by score, never saved (worked out from results) |
| repair | streak repair | `ones` mend 1 day, `threes` mend up to 3 |
| Harbor log | Harbor log | Past days |
| Description | the small grey notes | Hidden when Descriptions is off |

## Later (agreed, not now)
See `docs/LATER.md`.
