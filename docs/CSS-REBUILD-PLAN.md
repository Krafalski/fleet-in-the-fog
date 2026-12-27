# CSS rebuild: plan (Dec 6, agreed in outline; start next session)

The HTML is clean, so the CSS gets rebuilt from scratch, from the outside in, instead of patched.
Nothing goes live: family testers try the web version first.

## What we keep
- **theme.css** (palette + parts, light and dark). It's the starting point, not part of the rewrite.
  79 solid colors after merging near-twins on Dec 6 (was 90). The palette gets settled first (step 1).
- **The checks:** css-check.py (colors only in theme.css), style-diff, visual-check pictures, func-check, tests.
- **The animations** (fog lift, ships bobbing, plane, win sequence, harbor swell…): copied over near the end and tuned.
- The old CSS stays in git and in docs/archive as a reference to borrow values from, never to paste wholesale.

## Step 0 (first, before any CSS): a code review of the HTML and behavior
Tidy everything that would make the CSS harder, so the styles can be simple:
- **Class names:** one naming scheme (block__part--variant, is-*) everywhere. No leftovers from old names
  (`.dock`, `.segmented`, `.actions`…), and nothing styled by tag alone inside components.
- **Same thing, same component:** cards built by hand that should be InfoCard (the earned cards, the rare cards),
  buttons that should be IconButton, pill rows that should be PillGroup. One card shape means one card style.
- **Wrappers:** every wrapper has a job (a layout region or a component). Remove layout-only wrappers that exist to
  patch old CSS, and add one where a region (tray, results card body) needs a single parent to lay out its children.
- **Text structure:** card text as a title + a line (not loose spans), so spacing is set once (the squashed sighting
  and boat text).
- **No styling in code:** no inline `style={{…}}` for layout or color (move to classes); state as `is-*` classes or
  data attributes, not computed styles.
- **Behavior:** anything left from the review (props that can go, hooks that can be shared), with the tests and
  func-check green after every change.
Then re-run the HTML and accessibility checks and take new "before" pictures.

## Order (one layer at a time; check in after each)
1. **Wireframe first (bones).** Plain borders, no colors, no shadows, no animations: every box visible so the
   layout and spacing can be judged on phone and desktop. Steps 2–5 below are all built in this plain look.
   Only once the bones feel right does styling and color come in.
2. **Palette.** A small named palette (about 8 neutrals + accents + the fixed ship colors), then every part points at
   it. Contrast checked for every text/background pair, light and dark.
3. **The app.** Page, fonts, the app frame and its direct children: their widths, heights and places
   (top bar / nav, the screen, the tray). Phone and desktop.
4. **Next layer in, per region:** the top bar (icons, title, header), then each screen's main blocks.
5. **The game screen:** fog card, legend, the board (rows, slots, marks), the tray.
6. **Results, dialogs, Harbor log, fleet, help.**
7. **Color and styling** on top of the bones: palette and parts.
8. **Animations** copied in and tuned. 9. **Dark look** pass (parts already exist).

## House rules for the new CSS
- Flexbox and grid; sizes set by the parent, not patched by children.
- No overrides unless there's no other way (and then a one-line comment saying why). No !important, no ids.
- Every color from theme.css. Breakpoints only the agreed ones, in one place.

## The target: what the designer noticed, and what it should be
- **Results, earned cards:** the whale and the boat start at different heights / aren't centered; the sighting text
  is off and squashed together; the boat card's text is off too. Both cards: same height, art centered, text spaced.
- **The tray** (the one we designed): ships + Log guess + Options/Lookout/Spyglass together in the tray, as in
  mockup B. **On phones it's fixed at the bottom.** In the current pictures these sit in other places.
- Plus the list in REBUILD-PLAN.md ("classes with no CSS yet"): screen-reader text showing, pop-ups at the
  bottom of the page, the off-screen Replay confirm, unstyled pill groups / info cards / tray tools.

## Reference pictures
- "Before" pictures of the current rebuild: 48, from visual-check.js.
- Worth taking next session: the same 12 states from the Dec 6 baseline build (commit c9e21be, the look that was
  live-quality) as the "how it should feel" reference, next to the mockups in mockups/.

## Targets (Dec 6)
- **Phone:** the layout in the Devpost submission pictures was good: `docs/reference/phone/` (s-bay, s-sea,
  s-win, s-practice-win, s-fleet, s-harbor, s-help, s-dusk, and the gallery cards 1–5).
- **Desktop:** this morning's mockup B (the tray consolidated, beside the board):
  `docs/reference/desktop/6-B-open-sea-aligned.png`, plus 10–13 (Open Sea, Bay, Practice, Dusk), 8 (won), 9 (iPad).
- **Colors:** simplified to the small palette (step 1), not copied from the pictures.
- **User experience over pixel matching.** Where the cleaner skeleton fits better with a small shift, shift it.

## Themes: set up for custom themes later
How it works now: theme.css has the palette and the "parts" (one name per job), with a daylight value in `:root`
and a dark value in `[data-look="dark"]`. No other file has a color. That's the right foundation, with one gap:
many parts still hold raw colors instead of pointing at the palette. So a new theme today would have to repeat
dozens of parts.

The fix, done in the palette step:
- **Three levels.** Palette (raw colors, about 16) → parts (only `var(--palette…)`, never a raw color) → components
  (only parts).
- **A theme changes only the palette**, for both looks:
  `[data-theme="x"] { …palette… }` and `[data-theme="x"][data-look="dark"] { …palette… }`. The parts and
  components don't change. A part only gets a theme override when a theme really needs a different job mapping.
- **Fixed on purpose:** the six ship colors (gameplay), and the art's own paint.
- **Checks:** css-check also fails on a raw color inside a part; the contrast check runs for every theme × look.

## Progress
- **Dec 6, layer 1 (the app):** old CSS moved to docs/archive/css-v1 (reference only). New: styles/base.css (page,
  helpers), app/app.css (frame, top bar grid, the screen column), screens/game/game.css (the game's regions:
  head / fog line / play area; phone: the tray sticks to the bottom; wide: the tray beside fog + board),
  styles/bones.css (a plain line around every box). Layout sizes are theme tokens (--gutter, --gap, --screen-w,
  --screen-w-wide, --tray-w). Functional checks: all 67 pass (the Replay confirm works again).
- **Dec 6, steadiness (the designer's rule):** the nav bar, the board's start and the tray never move. Fixed heights as
  tokens (--topbar-h 64, --head-h 164 / --head-h-wide 132, --fog-line-h 190; retuned as the inner layers land);
  a sighting's note sits over the fog card instead of pushing the board. steady-check.js: all steady.
- **Dec 6, layer 2 (top bar and game head):** ui/ui.css (44px icon buttons, pill groups, the segmented size
  pills). Game head: hint line, Practice switches, legend (Notes pushed right). Head heights raised to fit
  Practice's two switch rows: --head-h 200 (phone), --head-h-wide 136. Open question for the designer: daily games only
  need 159px on the phone, so Bay and Open Sea carry ~40px of spare room. All checks green, all steady.
- **Dec 6, Practice labels (the designer chose b):** Practice's switches are "Each ship / Totals" and "Bay / Open Sea", so
  they fit on one row even on a 360px phone. --head-h back to 164 (every game needs 158–160). Desktop stays 136
  (Practice's pills are taller than the daily hint line).
- **Dec 6, layer 3 (fog line + board, together):** they share one set of columns (row number · ships · totals),
  defined once in board/board.css. The spot width fits the space with container units (cqw), up to each mode's
  own width, so there are no per-phone-width overrides. The fog card spans the line with the score in the
  number column (Bay) or the totals column (Open Sea, Totals); a sighting covers the card but not the score.
  Wide screens: grid rows are fixed (head, fog line, then the board), so a tall tray no longer opens a gap.
  --fog-line-h 190 → 80: the board starts 146px higher on a phone. `game--totals` on the screen replaces
  fog-line--play / fog-line--totals. steady-check now also checks the fog's spots sit right over the board's.
  Strategy changes: neighbors that share a layout are built together; close-ups (close.js, 2x) for detail.
- **Dec 6, layer 4 (tray + results):** ui.css gains the buttons (primary, outline, link, with-icon) and the info
  card. tray/tray.css: phone = tools and Log guess on the top line, the six ships in one row under them (as in the
  submission pictures); wide = tools, ships in two columns, Log guess at the bottom (mockup B). results/results.css:
  heading, stats five across, groups. The earned cards: two equal columns that stretch to the same height, the
  picture in a 64px `earned__art` box (new wrapper in EarnedCard / EarnedCards), so both titles and lines start at
  the same place. All checks green, all steady. the designer: the remaining layers go in one pass.
- **Dec 6, the rest of the bones, in one pass (the designer's call):** pop-ups (ui.css: one dimmed page + card; the rules
  card's middle scrolls with its buttons pinned), game dialogs and the small board things (dialogs/dialogs.css:
  end card, Practice win card, Game options, Notes, the Replay question, the carry switch, the finished board),
  game-pieces/pieces.css (rules card, rules list, repair card, legend keys), app/welcome.css, fleet/fleet.css,
  harbor-log/log.css; top bar links and the testing ribbon in app.css; one new bones token, --bones-scrim.
  The carry switch now says "Carry correct ships to the next row". Every class on the page has layout now;
  what's left unstyled is only color and motion hooks (anchors, art looks, the plane, sea counts), which belong to
  the palette, styling and animation steps. All checks green, all steady.
- **Dec 6, the look goes on ("I want to see the final product"):** instead of a new palette, the existing
  theme.css palette (from the submission) and its dark look. New `skin` layer, after components:
  styles/skin/carried.css = the first CSS with only its look kept (colors, edges, shadows, fonts, motion; made by
  tools/skin-extract.py, sub-layers skin.base / skin.app / skin.components keep the old winning order);
  styles/skin/parts.css (skin.parts) = the look for parts the first CSS never styled (pill groups, the tray's tools
  and Log guess, the score, dialogs, carry switch, cards). New parts in theme.css: --segment-*, --tray-tool-*,
  --score-text / --score-label (each with a dark value). bones.css is off (kept for debugging). All checks green,
  all steady; phone, desktop and dark checked by eye. Later: fold carried.css into each component file.
- **Dec 6, palette review:** palette approved with one change: the lantern gold is softer ("honey":
  --lantern #E2B65A, --lantern-pale #FBF1D6, --row-current #FDF6E4, softer glows; was #F0B429 / #FFF3CC / #FFF6DC).
  Dusk's silver moonlight unchanged. Same-color duplicates now point at one palette name (test-light, sea-current,
  day-empty, log-guess-off-*, log-won-game-bg, topbar-icon-here, fog-spot). The CSS rebuild is done.
- **Dec 6, bug fix ("embiggen the animals, they are the stars of the show"):** the earned cards draw the
  animal and the boat at 2.4× (96px wide, was 1.4×), in an 84px picture box (`ART_SIZE` in EarnedCards.tsx). The
  streak-repair card beside them matches: the dolphin at the same size and height as the animal, its title the
  same size as the animal's name.
