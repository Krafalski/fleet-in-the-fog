# Cozy pass (night of Dec 6, 2026)

the designer: "the old version felt more cozy." The Reddit version (Dec 4, 2026-12-04-wincard) was built and photographed
next to the rebuild in the same states (phone and desktop, daytime and dusk), and measured: sizes, gaps, font sizes,
animations. The new desktop tray (mockup B) was left alone on purpose. Each fix is its own commit ("Cozy pass N").

## What was different, and what was done
1. **The fog's drifting clouds were gone.** Their size and place were layout rules, which the carry-over drops, so
   they drew at 0×0. Restored (fog card and welcome card). The biggest single loss.
2. **The results felt loose.** The head kept its board-height even with no board, leaving a gap; gaps were 16px
   (old 10px); type was a size up. Now: the head is only as tall as its words on the results, old gaps and sizes
   (hint line 12px centered, legend 12px, headings 24px, labels 11px), 14px of room inside the results panel.
3. **"See your sightings →" / "See in fleet →" were missing** on the earned cards (the words moved into a span,
   the old rule looked for a div). Back.
4. **Open Sea rows on a phone** were 44px apart; old 36px. Back to 36px (ten rows sit snug). Misses and empty
   places in the totals are small dots again, so the anchors stand out.
5. **Info cards** (Rare sightings, Ship's stores, Fleet Admiral, Settings) were plain white cards that showed every
   rare animal before it was found. Now as before: not found = dashed outline, picture hidden; found or "on" =
   gold glow; settings = paper; titles in the display face. Light paper at dusk too.
6. **Help** lost its numbers (1. 2. 3.). Back.
7. **Harbor log**: filters, the week range and the entries back at their old sizes; entries left-aligned.
8. **Game options** rises from the bottom as a sheet on a phone again; Notes' "Got it" full width; pop-up text 14px.
9. **Wide screens**: the results are one snug column again (the page is wide only while the board sits beside the
   tray).
10. Small: Play full width on the welcome card; buttons fit their words ("Show my guesses" no longer wraps).

Animations were compared too: the same ones run in both versions.

## Left as is (on purpose, or for the designer to decide)
- The desktop top bar spans the wide layout (old: narrow). Part of the new desktop design.
- Screen titles are the same size on every screen (old: a little smaller off the board), so the nav never shifts.
- "Help" (new name) instead of "How to play".
- Small things: the legend now fits on two lines (old: three); the Harbor light pills sit under the words, not
  beside the lighthouse.

## Checks
226 tests, CSS check, 67 functional (the clock is now pinned to Dec 6; the six Harbor log failures earlier were the
real date rolling over to Dec 7), 12 HTML states, steady (nav, board, tray, fog over board), review-check.
Picture: cozy-before-after.png (Reddit version left, tonight right, per state).
