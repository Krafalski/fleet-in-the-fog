# Skeleton rebuild plan (branch: `skeleton-rebuild`)

Written Dec 6, 2026, so we both remember why and how when we come back to it.

## Why
The desktop tray (Dec 6) works and was tested at every size, but it's CSS stacked three layers deep:
1. the original desktop rules,
2. the phone rules, which shuffle pieces with `order` and `display: contents` because the HTML is in a different order than the screen,
3. the Dec 6 desktop block, which overrides (1) to copy (2).

It's stable, but hard to change. The fix: HTML in the order things appear, reusable pieces, and one small, clear layout for both views.

## Ground rules
- **`main` and Devvit stay on the Dec 6 build until judging ends (Dec 16).** This branch is never merged or uploaded before then.
- One piece at a time. Each step ends with the game still playable and a commit.
- No change to game rules, saving (`api.ts`) or Redis. This is structure and styling only.
- Plain names, one name per thing.

## The target skeleton (game screen)
```
app-frame
  app-bar            (TopBar)
  screen game
    mode-line        (Bay / Open Sea / Practice)
    practice-switches (Practice only)
    key              (legend)
    fog-line         (score + fog card)
    play-area
      board-column   (board, carry toggle)
      tray           (Options, Lookout, Spyglass, ships, Log guess)
```
One grid places `tray`: at the bottom on phones, on the left on desktop. Tab order then matches what people see.

## Steps
1. **Wireframe view.** Turn off every stylesheet and add a debug sheet: black and white, a blue outline on every box. Look at each screen.
2. **Game screen skeleton.** Reorder the HTML to the target above; pull repeated pieces into components.
3. **Other screens.** Instructions, Harbor log, Achievements, the results panel, the welcome card, Options: same pass.
4. **Layout CSS only.** Grid and spacing for phone and desktop. Still black and white.
5. **Colors** (day and dusk).
6. **Buttons, sizes, type.**
7. **Animations, one at a time:** fog drift and shape changes, end-of-game fade and slide (FLIP), sightings, Harbor log page turn, icon bob and beacon, Lookout ruling out a ship, streak repair.
8. **Full check:** every mode, every size (699, 700, 820, 1180, phones 340–430), dusk, keyboard, screen reader, reduced motion.
9. Then, and only then, merge.

## Things to remember to check along the way
- Fog ghost ships line up over the board columns (Bay, Open Sea, Practice both sizes, both feedback styles).
- The score sits over the row numbers (Bay) or the totals column (Open Sea, Totals).
- Board and tray always start in the same place in every mode (muscle memory).
- Nothing jumps at the end of a game, on repair, or at the end of Practice.
- The phone dock covers the bottom of the screen on tall phones.

## Notes for the CSS steps (from step 2)
- `.visually-hidden` (screen-reader-only text) is used by the game heading and the row announcement. It's the
  first rule the new CSS needs, or both show on screen.
- Holding states: `.is-holding` (hidden, keeps its space; the element is also `inert`) and `.is-gone`.
- New class names: `tray`, `tray__tools`, `tray-tool` (`--golden`, `--text`), `tray-tool__count`, `tray__next`,
  `tray-next`, `score`, `score__btn`, `score__breakdown`, `pill-group`, `end-actions`, `topbar__nav`,
  `earned__text`, `earned__line`, `earned__open`, `plane-card__text`, `plane-card__line`.
- After a Practice game the Keep playing buttons replace the ships in the tray: give `.tray` a steady height so nothing jumps.

### From the review fixes (Dec 6)
- Quiet mode is now React: hidden notes get the class `is-quiet` and `aria-hidden`. Replace the
  `[data-quiet] …` rules in app.css with one `.is-quiet { opacity: 0; pointer-events: none; }`.
  `.feedback-toggle--top` no longer exists: its rules can go.
- A rare sighting opened from the results gets `is-focus` on its InfoCard (was only on `.trophy-card`):
  move the `rareFocus` animation to `.info-card.is-focus`.
- **Found by the real-click checks (Dec 6): the Replay confirm is off the top of the page.** `.confirm` is
  `position: absolute` inside `.end-actions` and lands about 100px above the document, so a player can't see or
  tap it (rect y ≈ -396 at 390×900 after a win). Rebuild only: in the Dec 6 baseline its parent `.actions`
  is `position: relative` and the confirm shows; the new parent `.end-actions` isn't. The old checks clicked with dispatchEvent, which hid this. Fix in
  the CSS step; the functional check fails until then (`CLICK … Replay`).

### Found by the "before" pictures (Dec 6): the rebuild's new class names have no CSS yet
The HTML rebuild renamed and added pieces; their CSS is part of the CSS step. These have no rule at all today, so
they show up unstyled in the pictures:
- **`.visually-hidden`** (the game heading and the row read-out). Screen-reader text shows on screen. Base style, first.
- **`.dialog`, `.dialog__card`** (Options, Notes, How to build your fleet, the end-of-game card): pop-ups sit at the
  bottom of the page instead of over it.
- **`.pill-group`**, **`.info-card`** and parts, **`.keep-playing`**, **`.tray`**, **`.tray__tools`**, **`.tray-tool`**,
  **`.end-actions`**, **`.topbar__nav`**, **`.score__btn`**, **`.score__breakdown`**, `.earned__open/__text/__line`,
  `.creature-note__text`, `.notes-key`, `.note-flag__svg`, `.mini-anchor__body`, `.fleet__item--all`, `.help`, `.is-holding`.
  (Some may only need the old rule renamed: e.g. `.segmented` → `.pill-group`, `.dock` → `.tray`.)
- About 60–80 old rules style classes the code no longer uses (the dead-CSS step).
