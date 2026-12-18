# CSS inventory (phase 2, step 1: reading only, Dec 18)

Everything the game's CSS uses today, and what I propose to fold together. **Nothing has changed yet.** Each decision
is numbered (C1, S1…) so you can answer "C2 yes, C4 no" or "show me C3 first".

## The headline: why dusk keeps breaking

Dusk only changes the **page** (the sky goes from #EAF4F6 to #577188). The **cards, panels and buttons stay pale** in
both looks. So there are really two kinds of text:

- text on the page: dark by day, **light** at dusk;
- text on a card: dark in **both** looks.

The dusk bugs we found this week were one of these used where the other belonged: light text on a pale card ("still lost in
the fog"), or dark text on the dusk page ("See in fleet"). Today nothing in the names tells them apart, so each new
piece is a fresh chance to pick the wrong one. The roles below make the difference part of the name.

## Colors: the numbers

| | Dec 6 (after the last tidy) | Today |
|---|---|---|
| Distinct solid colors | 79 | **97** |
| See-through colors (rgba) | n/a | 42 (21 base colors) |
| Names in theme.css | n/a | 218 by day, 138 changed at dusk |
| Palette colors | n/a | 65 |
| "Parts" (one name per job) | n/a | 138, of which **74 hold their own color** instead of pointing at the palette |
| Parts used in only one place | n/a | 72 |
| Names nobody uses | n/a | 21 (boat paints, old bones look, the trial ribbon, two anchor settings) |

So it drifted: 18 new solid colors since Dec 6, mostly from parts that got their own value when they should have
pointed at a palette color.

## C. Colors: proposed roles

Each theme fills in these roles; everything else points at a role. Day and dusk values are today's.

**Surfaces**
| Role | Day | Dusk | Today's names |
|---|---|---|---|
| `--page` | #EAF4F6 | #577188 | --fog (plus the wisps image, --page-bg) |
| `--card` | #E6EEF5 | same | --panel |
| `--card-raised` | #FFFFFF | #C6D4DE | --button |
| `--card-paper` | #F7FBFC | same | --paper |
| `--sunken` | #D3E3EB | same | --track, --water (twin) |
| `--overlay` | rgba(41,50,65,.35) | rgba(20,30,42,.5) | --backdrop, --options-backdrop |

**Text**
| Role | Day | Dusk | Today's names |
|---|---|---|---|
| `--text-on-page` | #3D5A80 | #F2F6F8 | --page-text |
| `--text-on-page-quiet` | #33496A | #EAF0F5 | --page-text-soft |
| `--text` (on cards) | #3D5A80 | same | --ink |
| `--text-strong` | #33496A | same | --ink-soft |
| `--text-quiet` | #4C6383 | same | --ink-muted |
| `--text-on-fill` (on a filled button) | #F2FAFC | same | --on-ink |
| `--link` | #28629A | same | --link (--page-link at dusk) |
| `--danger` | #A2412E | same | --danger |

**Lines**
| Role | Day | Today's names |
|---|---|---|
| `--line` | #C9DCE4 | --line |
| `--line-dashed` | #B6CCD8 | --line-dashed |
| `--line-soft` | #98B0C6 | --outline-soft |
| `--line-strong` | #6E89A8 | --outline |

**Accents and states**
| Role | Day | Dusk (moonlight) | Today's names |
|---|---|---|---|
| `--fill` (the main button) | #3D5A80 | same | --ink as a background, --main-btn-bg |
| `--highlight` | #E2B65A | #AFC2D4 | --lantern |
| `--highlight-pale` | #FBF1D6 | #EAF0F5 | --lantern-pale, --picked |
| `--highlight-deep` | #B8902F | #8DA2B6 | --lantern-deep |
| `--highlight-text` | #7A5200 | #34506E | --gold-text |
| `--warn` / `--warn-text` | #EE6C4D / #3B140A | same | --peach, --peach-ink |
| `--disabled` | #B7C9D6 | same | --disabled |
| `--ruled-out` | #DCE6EB | same | --ruled-out |

**Kept as their own small families** (they're the game's world, not the interface, so they stay as named parts but
each points at a family color): the water and waves (Bay and Open Sea), the pegs, the fog, the Harbor log's ledger
paper (its warm paper look is deliberate), the test board, and the drawings' paints (in the art files, out of scope).

- **C1.** Use these roles, with "on page" and "on card" text as separate names. *My recommendation: yes; it's the
  fix for the dusk bugs.*
- **C2.** Delete the 21 names nobody uses. *Yes: no visual change.*
- **C3.** Every part points at a role or a family color; no part keeps its own color. *Yes, but parts whose own color
  is a near-twin of a role (below) change by a shade. Your call per group in C4.*
- **C4.** Fold the near-twins. At a difference you can't see side by side (ΔE under 3), 97 colors become 77. These are
  the groups:

| Group | Colors | Proposed single color |
|---|---|---|
| near-black | #22282E, #1F2A33 | #1F2A33 |
| deep blue | #2B4566, #33496A, #2E4A6B | #33496A (ink-soft) |
| grey | #97A2A8, #9AA7B0 | #9AA7B0 |
| sea blue | #9EBCC9, #9CC0D1 | #9CC0D1 |
| blue-grey | #AFC7D1, #B7C9D6, #B6CCD8 | #B6CCD8 (line-dashed) |
| grey-green | #BCCDD3, #C2CDD1 | #BCCDD3 |
| pale blue 1 | #C2DAE5, #C9DCE4 | #C9DCE4 (line) |
| pale blue 2 | #CCD9DD, #D2DDE5, #D4E0E6 | #D4E0E6 |
| pale blue 3 | #D0E1E8, #D3E3EB, #D3E6EE | #D3E3EB (track) |
| pale blue 4 | #DCE6EB, #DFEBF0 | #DCE6EB (ruled-out) |
| pale blue 5 | #E6EEF5, #EAF0F5 | #E6EEF5 (panel) |
| near-white blue | #EAF4F6, #F2F6F8, #F2FAFC | keep #EAF4F6 (the page) apart; #F2F6F8 + #F2FAFC → #F2FAFC |
| cream | #FBF7EE, #FBF8EF | #FBF8EF |
| white | #F7FBFC, #FFFFFF, #FFF | #FFFFFF and #F7FBFC stay two (paper vs pure white) |

- **C5.** The 42 see-through colors come from 21 base colors. Fold them into a few: shadow (41,50,65), page-white,
  gold glow, moonlight glow. *Yes; the shadows below use them.*

## S. Sizes

**S1. Font sizes: 15 today.** 12px ×21, 13 ×16, 14 ×16, 15 ×12, 11 ×10, 24 ×4, 20 ×4, 17 ×4, 16 ×3, 18 ×3, 10 ×3,
30 ×1, 9 ×1, 28 ×1, 22 ×1.
Proposed 10 steps: **10, 11, 12, 13, 14, 15, 17, 20, 24, 30** → fold 9→10, 16→15, 18→17, 22→20, 28→30.
(Text that changes size moves a little: worth a look before saying yes.)

**S2. Line heights: 12 today** (1, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, and 16px, 20px, 34px once each).
Proposed 4: **1 (one line), 1.15 (snug), 1.3 (headings), 1.4 (reading)** → fold 1.1→1.15; 1.2, 1.25, 1.35→1.3;
1.45→1.4. The three px values stay (they line things up exactly).

**S3. Font weights: 400, 500, 600, 700, and 800 once.** Proposed: fold 800→700.

**S4. Corner rounding: 19 today.** 14px ×23, 12 ×16, 16 ×14, 50% ×13, 10 ×11, 18 ×10, 999px ×7, 9 ×4, 20 ×3, 5 ×2,
8 ×2, 17 ×2, 25 ×1, 22 ×1, 2 ×1, plus four special shapes.
Proposed 6 + round: **6 (small), 10, 14 (cards), 18 (big panels), 999px (pills), 50% (circles)** → 5, 8, 9→6 or 10;
12→10 or 14; 16→14 or 18; 17, 20, 22, 25→18. This one changes the most edges; I'd show you before and after.

**S5. Spacing (padding, margin, gap): 22 values.** Most are already on a 2px rhythm: 2, 4, 6, 8, 10, 12, 14, 16, 20,
24. Proposed: name that scale (`--space-1` = 2px … ) and fold the odd ones (3, 3.5, 5, 7 → nearest; 18, 22, 26, 30
looked at one by one). The two negative values are positioning tricks and stay.

**S6. Letter spacing: 7 values** (0.02–0.14em). Proposed 3: **0.04em, 0.08em, 0.12em**.

**S7. Shadows: 41 different ones.** Most are a few shapes repeated with different colors. Proposed tokens:
`--shadow-small` (buttons), `--shadow-card`, `--shadow-lift` (panels and dialogs), `--ring` (1px line edge),
`--ring-highlight` (the 2px gold / moonlight ring), `--glow-highlight` (the soft gold glow). The one-offs (fog spot,
plane, ledger page) stay named parts.

## What happens after you decide
1. C1–C3 and C5 first: they rename and repoint without changing what you see (except where C4 or S says so).
2. Then each fold you said yes to, one group at a time, with before/after pictures of anything that moved.
3. The quick check after each step; the full check at the end of phase 2.
