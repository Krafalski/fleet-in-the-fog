# CSS refactor (Dec 18, branch `css-refactor`)

Goal: CSS that's easy to theme and easy to read. A small set of shared color roles that every theme fills in, base
styles for plain elements, then each component styled by nesting inside one sensible class. BEM goes.

Ground rules:
- Its own branch, never main. Controlled: classes (and maybe a few IDs) change, the HTML structure doesn't. Fix
  something structural only if we genuinely run into it.
- Pixel-perfect against the baseline, except where a better way is worth a small change. Those changes are named
  and saved for a polish pass.
- The game works at every step: nothing is commented out wholesale. New layers go *under* the current CSS, and old
  rules are deleted a few at a time, checking as we go.

## Phases
0. **Baseline** (done Dec 18). The git tag `css-baseline` is the "before". See below.
1. **Animations in their own file** (done Dec 18): `styles/animations.css`, every @keyframes and every rule that
   plays one, moved by `tools/move-animations.py`. Each layer keeps its place; inside it: Animals, Boats and ships,
   Other (alphabetical by animation name; the animal moves keep their own blocks), then pauses and stops, then
   reduced motion. Checked: 68/68 pictures the same, 0 computed-style differences, and 0 animation differences with
   motion on.
2. **Variables** (done Dec 18; decisions and numbers in `docs/CSS-INVENTORY.md`). In theme.css:
   - Color roles: `--page`, `--card`, `--card-paper`, `--card-raised`, `--sunken`, `--overlay`; `--text` (on cards) and
     `--text-on-page` (on the page: light at dusk), `--text-strong`, `--text-quiet`, `--text-on-fill`; `--fill`;
     `--line`, `--line-dashed`, `--line-soft`, `--line-strong`; `--highlight` (gold by day, moonlight at dusk) and
     `-pale`, `-deep`, `-text`, `-glow`; `--warn`, `--warn-text`. 21 unused names removed; near-twins folded
     (97 colors → 67, too close to see: 68/68 pictures unchanged).
   - Type: `--fs-10` … `--fs-30` (15 sizes → 10), `--lh-tight` / `--lh-snug` / `--lh-heading` / `--lh-body`,
     `--fw-*`, `--tracking-s/m/l`.
   - Shape: `--radius-s/m/l/xl/pill/round` (19 → 6), `--space-2` … `--space-24` (one rhythm; 3px and 3.5px kept
     exact where they fit a fixed box), `--shadow-card`, `--shadow-lift`, `--ring-line`, `--ring-highlight`,
     `--ring-highlight-inset`, `--glow-highlight`.
   - The sizes moved a few pixels on purpose (before/after pictures sent Dec 18); the "things never move" check passes.
3. **Kitchen-sink page** (built Dec 18, waiting for the designer's review): `dev/kitchen-sink.html` in the project folder (open it
   on the dev server at /dev/kitchen-sink.html) shows every plain HTML element, by day and at dusk, on the page and on a
   card. Its styles are `src/styles/elements.css` (layer `elements`), from the roles only. The idea that fixes the
   dusk bugs for good: **each surface sets the text colors for what sits on it** (`--fg`, `--fg-quiet`, `--fg-link`):
   the page sets the on-page colors, a card (`.card`) and a dialog set the on-card ones, and elements only use `--fg*`.
   Not loaded by the game yet; phase 4 does that.
   A third look, **Stormy night** (`[data-look="storm"]` in theme.css), is a test of a proper dark mode: near-black
   with a plum undertone, dark cards with light text, and a grey-blue storm glow for the highlight. It sets only the
   roles first, then the game's own parts. It is now in the game too (Options → Harbor light: Light / Dusk / Storm /
   Auto; the old "Dark" label is now "Dusk"). The parts were drafted with `tools/draft-theme.py --write` (it maps each
   day color into the storm palette and writes between the START/END markers), then the misses were tuned by hand in
   the "tuned by hand" list above the draft: the draft skips any name already there, so rerunning it is safe.
   The little fleet has its own night set in storm (Dec 18): jewel tones on harbor-gray #626C79 hulls. The six
   starter ships' colors are theme names (`--ship-*`), pointed at by `styles/skin/ships.css` via the art's own colors
   and `data-kind` on the ship's svg; by day and at dusk they are the art's colors.
   Hand-tuned so far: the playing row, the tray and the strip behind the ship buttons, the fog card (one dark bar, like dusk), the test board, and the Harbor log ledger. Storm does not inherit
   from dusk. Pictures: `LOOKS=storm node tools/checks/visual-check.js`.
4. **Base under the game** (a lower CSS layer), then delete the old rules it now covers, a few at a time, comparing.
   Step 1 done (Dec 18): `styles/elements.css` is loaded as the `elements` layer, under everything. the designer's call: the
   base is **this game's look, not a general framework**, so wherever it leaked into the game it was changed to match
   the game rather than the game opting out. Taken out of the base for that reason: the button shadow, 44px minimum
   height and rounding; the link underline offset; the 15px page size (the game is 16px); the icon width limit; small
   text's size and color; heading line height; list-item spacing; label weight; checkbox accent and alignment; and the
   table's numbers, borders and margins. The dev bar rolls back the button and link looks (it keeps browser buttons).
   Result: style-diff 0 in every state except the visually hidden game heading (now Fraunces, never drawn); pictures
   identical apart from the new Storm option in Settings; func 68, steady OK.
   Step 2 done: `styles/base.css` folded into `styles/elements.css` (one base file; layer `base` is gone).
   Step 3, first two batches done: the carried plain-element rules moved into the base (page background, font, grain,
   button basics), and the base button is now bare, like the game's own buttons (no padding, border or background;
   inherits font and color; pointer), so 80 repeated lines came out of 25 rules (tools/strip-bare-button.py, which
   only touches rules whose class is only ever on a `<button>`), plus three list/paragraph resets. Kept in the skin
   because they must win: body text color and the disabled-button cursor. Full check: style-diff 0 apart from the
   hidden heading, 68 pictures the same, func 68, steady OK.
   Batch 3: the same bare-button lines from the button rules the script could not see on its own (classes set
   through a variable, `> button` rules; listed by hand in the tool): 40 more lines. Two catches, both fixed: a
   `font-size` written before `font: inherit` had been dead code and came back to life when the inherit went (deleted,
   so the Harbor log pills stay 16px); and `.log .day-game` needs its `background: transparent` because it overrides
   the day buttons' card color (kept, with a note). Lesson: a reset in a later layer can be undoing an earlier rule, so
   every batch still gets its comparison run. The `cursor: pointer` lines left are on things that are not buttons
   (a label, the fog card, board slots, tap targets) and stay.
   **Adjusted after step 1 (Dec 18, with the designer):**
   - The base is copied from how the game already draws things; the kitchen sink mirrors the game, it is not a design
     to aim for. Nothing goes in the base that the game does not already do.
   - Lighter checks per batch: style-diff on the 2-3 states the batch touches (3-4 min), the full run (all states,
     pictures, func, steady) once at the end of each step.
   - One base file: `styles/base.css` folds into `styles/elements.css` (step 2), then old rules the base now covers
     are deleted a few at a time (step 3 onward).
   - Stormy night is a side project: polish it any time, it does not hold up the refactor.
5. **Checkpoint:** the designer checks it; code review.
   **Phase 5 code review (Dec 18), everything since `css-baseline`:**
   Fixed during the review: `kbd` was styled in three places that half-cancelled each other (ui.css, the skin, the
   base); now one rule in the base. Removed a text-selection color the base had added (the game never had one), a
   focus rule that never won, and stale comments. Checks unchanged.
   Open, for the strategy session and nesting:
   1. **The look still lives apart from the layout.** `skin/carried.css` (~480 lines) and `skin/parts.css` (~160)
      hold each component's colors and edges; its layout is in the file next to it. Nesting each component into one
      block is the biggest win left.
   2. **Overrides of overrides.** Example: the Harbor log's `.day-game` has an older card look (border, card color,
      shadow) that `.log .day-game` then undoes for the ledger (`background: transparent` and others). `.day-game`
      is only used in the log, so nesting should keep just the ledger look; then the transparent line goes too.
      Expect more of these; style-diff finds them.
   3. **Body text color.** The base sets the page's text to the on-page color; the skin still sets `--text` (the
      on-card color) and the screens set their own. Decide while nesting; ideally the screens use the surface colors.
   4. **The `.card` surface** in the base is only used by the kitchen sink. Game cards that adopt it get the right
      text colors in every theme for free (this is what makes dusk and storm cheap).
   5. **Base elements the game does not use** (definition lists, quotes, code, forms, progress, dialog) are only on
      the kitchen sink. They follow the roles but are not copied from the game; leave them, but they are unproven.
   6. **Stormy night:** 43 part colors are still the tool's first draft, unreviewed.
   7. **Small:** the hidden game heading picks up the heading font (never drawn; it is style-diff's one standing
      difference). One-time tools (`move-animations.py`, `strip-bare-button.py`) could move to `tools/once/`.
   **the designer's proposed nesting order (Dec 18): outside in**, as in the Dec 6 rebuild: the page and app shell (top bar,
   screen frame), then each screen's containers and their sizes and places, then the components inside, and the board
   last. Each step folds a component's look (from the skin files) and layout into one nested block, deletes what it
   replaces, and runs the comparison on the states that show it. Goal: good, maintainable code to showcase, with the
   upkeep done up front so later work costs fewer tokens and less chaos. To confirm in the strategy session.
6. **Strategy session** (the junior devs asking the senior dev), then **nesting**, one screen at a time.
7. **Final comparison** against the baseline, then polish.

## The baseline (phase 0)
- **Build:** git tag `css-baseline` (master as of Dec 18, 2:51 AM, plus the extra check states). To rebuild it on a
  fresh machine: `git checkout css-baseline`, build, and use that build as the "before".
- **Pictures:** `visual-check.js`: 17 states × phone/desktop × day/dusk = 68 pictures. Two runs of the same build match
  (checked Dec 18), and the computed styles of two runs match in all 40 combinations. States: welcome, Bay, Open Sea, Practice, options, notes, win banner, results, finished board,
  Harbor log, Your fleet, How to play, a half-filled row, a loss, the loss revealed, a streak repair on offer, and a
  harbor with everything earned.
- **Computed styles:** `style-diff.js` / `style-diff-all.sh` compare every element's final style (color, size,
  spacing…) between two builds, in 10 states × day/dusk × phone/desktop. It catches a 1px or slightly-off-grey change a
  picture can hide. Its typing now waits for each guess to be logged, so both builds play the same game.

## The check after every step
1. `python3 tools/checks/css-check.py` (colors only in theme.css; every brace closed).
2. Pictures: `OUT=…/after ROOT=<new build> node tools/checks/visual-check.js`, then `python3 tools/checks/visual-diff.py <before> <after>`.
3. Computed styles: baseline build in /tmp/rb/outHEAD, new build in /tmp/rb/out, `bash tools/checks/style-diff-all.sh`. It reads
   every element and its ::before / ::after. With `ANIM=1` it runs with motion on and compares only how things
   animate (animation-*, transform-origin, transform-box). The pictures and the plain run hold motion still.
4. The tests and `func-check.js`.

## Found along the way (to tidy in a later phase)
- ~~Two @keyframes both called `propSpin`~~ (fixed Dec 18): now `propSpinPlane` and `propSpinSub`. The plane's
  propeller gets its own move back (it flattens to 25%, not the submarine's 15%), a deliberate tiny change.
