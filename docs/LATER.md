# Later: agreed, not now

Things we decided to do, but not yet. Newest first. Take items off when they're done.

## First, before anything new (Karo, Dec 24)
- **A code review of everything since the last one (the Dec 24 morning review).** Covers: the year's cups and the
  year-win scene (rules/cups.ts, YearWin.tsx, YearCups.tsx), the 18-win year-two pace, the noon fleet's 24 hours,
  the practice picker and its sizes, practice's ladders and sea urchins, the crossover colors (art/practiceColors.ts,
  the color swap in Creature.tsx), the barnacle's new rule, the nautilus trailing the visitor (layout.ts:
  nautilusPlace), the sea dragon's glide. Look for tidiness, repeated code, docs that no longer match, and type
  safety the local checks can't see (GitHub's build caught two on Dec 24).

## Running tab: fix Mon/Tue (Karo, Dec 19). Until then, only bugs that stop play get fixed
- **Dec 24 (Karo): queued, in this order.** Motion mockups sent for the anglerfish (lure sway + lunge), baby turtle
  (fast paddle), narwhal (slow roll), whale shark (tail sweep, lazy S), the seahorse school (slower bob, lean, fin
  shimmy) and three cuter Dumbos: build what she picks. Then the win screen wording (caption line, "Every voyage leaves
  a different harbor behind…", "Today's harbor") and the one-year ending (kitchen sink, sunken trophy, tap to toggle).
  Done Dec 24: sailfish and shark faster, the visitor swims in 3.5 s into the win screen, Options box readable at dusk.
  Already done: frosted results cards (58%), results roll up only once per game (data/harborSheet.ts).
- **Decided (Karo, Dec 24): the golden galleon stays at 360 wins; the year's ending comes 5 wins later, at 365.**
  After the galleon, say so somewhere (the galleon's card or the win screen): a line like "5 more wins to finish your
  year". Wording, and how it relates to the trophy (now: every boat in all four looks), to settle with Karo.
- **Year ending (Dec 24; mockup: docs/mockups/year-win-mockup.html). Stage 1 built Dec 24: the scene (screens/harbor-scene/
  YearWin.tsx, art/Trophy.tsx metals/engraving/treasure, previewable: &cup, &year-win, &cup-day, &year=2). Stage 2 built Dec 24:
  rules/cups.ts (365 and 730 wins per game, saved as v2:cup:<track>:<year>), year-two looks every 18 wins, cast.cup
  from the record, the cups in Your fleet (YearCups) and the results card. The Fleet Admiral award is retired.**
  - Cups per game: silver at the 365th Bay win, gold at the 365th Open Sea win; each game its own big win screen.
  - That win screen: the kitchen sink (every rare animal), the cup bursting up out of the water with a splash and
    sparkles, and the biplane right under the sun/moon, frontmost, towing "365 safe passages! You're a champion!"
    (wording may change); move the albatross out of its way.
  - The next day on: the cup rests on the sand, water only (no paper boat in the harbor); tap it to toggle the
    year-win scene and the normal harbor.
  - Your fleet: the cups replace the Fleet Admiral cup; the paper boat floats in them, on top of the treasure too.
  - Year two: looks every 18 wins instead of 30, so the second golden galleon lands at 720 wins and the treasure
    cup at 730 ("730 safe passages"). (15 a boat was checked: the galleon at 660, then 70 wins to the cup: too long.)
- **Trophy, decided (Karo, Dec 24):** the trophy comes in the first year, at 365: the game "ends" there. Maybe the
  year-one trophy is brass or silver, and finishing a second year (the extra boat colors) earns a gold one.
- **Trophy look, decided from mockups (Karo, Dec 24; docs/mockups/trophy-mockups.html, round 3):** year one is a
  silver cup for the Bay and a gold cup for the Open Sea, engraved with the date it was won (small, in the metal's
  darker shade). In Your fleet the day-one paper boat floats in it; in the harbor (and sunk on the sand) just water,
  no boat, so it never looks like a sunken boat. Year two: the same cups heaped with a little mountain of gold coins
  and gems (no background heap), pearls spilling over, two-tone sparkles (cream with a gold edge, so they show on
  light backgrounds too).
  **Engraving (picked Dec 24, docs/mockups/trophy-engraving.html):** an italic month ("December"), a thin rule with a
  dot, then the day ("24"), in Georgia, the metal's darker shade; the year split across the black base, "20" on the
  left of the little plate and "27" on the right, in the cup's own metal color.
- **Practice redesign, decided (Karo, Dec 24; docs/mockups/practice-spots-mockup.html, round 3).** Practice drops
  its Bay / Open Sea size switch. "Play: Bay / Open Sea" presets (Bay: Each ship, 4 spots; Open Sea: Totals, 5
  spots) set the picker in one tap; "Make your own": Each ship / Totals, then Spots 4 to 8 with Each ship, 4 to 6 with
  Totals (no grayed-out numbers: 7 and 8 just aren't there). Guesses: Each ship 6 at 4 spots, +1 a spot (10 at 8);
  Totals 8 at 4, 10 at 5, 12 at 6. Changing spots starts a new practice fleet. Needs the spots in the game state
  (about a dozen places read MODES[mode].slots) and the board's --slots set from it (sizes tried: 48px max, rows 44
  to 32px). Everything is selectable until the first row is logged; after that the picker grays out, and tapping it
  opens a small popover: "Start a new game to change these." Algorithm check (Knuth, totals): 5 spots avg 4.8 worst 6; 6 spots avg 5.3 worst 7; 7 about 8; 8 about 9.
- **Idea, later (Karo, Dec 24): a harder Bay, 5 or 6 spots instead of 4, and able to switch back.** The size is one
  number (rules/game.ts: MODES.easy.slots, with maxGuesses beside it), and the board already draws 5 for the Open
  Sea. What else it touches: each day's fleet is worked out from the date and the size, so a change needs a start date
  (from that day on, the Bay has 5) or old Bay games would no longer match their answers; the Bay's sightings ladder
  and the averages are tuned to 4-spot scores; the help text and the README say 4. Try it first in Practice: the
  Open Sea size with the "Each ship" marks plays just like a 5-spot Bay.
- **Far-off idea, not to build (Karo, Dec 24): a second quest after two years**, like the original Legend of Zelda:
  offer to start over, re-earning every boat and sighting in a similar but slightly different version, with a way to
  look back at the old scores.
- **One-year ending, more (Karo, Dec 24):** a year should mean 365 wins. Right now the golden galleon, the last boat of
  year one, comes at 360 wins (rules/badges.ts: days 360, "A full year: 360 wins"); the trophy is a separate thing,
  every boat in all four looks, which takes the second year. Decide: move the galleon to 365, or keep 360 and put the
  kitchen sink at 365. The second year keeps its few extra boat colors. Karo doesn't expect anyone past two years.
  **The biplane:** on the 365 win screen a biplane pulls a banner across, the most forward thing in the scene (in
  front of the lighthouse and the boats), on its own path, higher or lower than the albatross (or move the albatross).
  A fairly long message ("You did it, champion…"; wording to decide together).
- **Accounts, planning only (Karo, Dec 24): not before Christmas; plan it together first, maybe mockups, then build
  once.** Karo would rather settle the design before building than build and redo. Her thoughts so far:
  - A separate Settings button, with two parts: Settings and Account. Move today's settings there, and give them one
    more pass (Descriptions / quiet mode: keep or remove?).
  - "Create account" explains the benefits: compare scores, sync across devices. And says plainly that progress lives
    in this browser now, so clearing browser data loses it; an account keeps it.
  - Username plus a shared group password or your own. Needs a password reset. Maybe a magic link (email sign-in)
    instead of or beside passwords: open question. No money or private data, so keep it light, but pleasant.
  - **Moving existing progress in (Karo, Dec 24):** creating an account copies everything already in this browser
    (results, boats, looks, sightings, streak) up to the account, once. Open questions: what if the account already
    has progress from another device (merge day by day, keeping the first game played each day?), and whether the
    browser copy is kept as a backup. data/migrate.ts already moves saved data between formats, a starting point.
- **Later (Karo, Dec 24): saved progress on a small server, opt-in.** Off by default; progress stays in the browser
  as now. A "Save progress" button somewhere, with a note like "Progress is saved in this browser. To keep it across
  devices, create an account." Baby sign-in: pick a username, then either a shared group password or your own. Lets
  Karo, her mom and her cousin share real "Everyone today" harbor scores. Plan: plug a server store into
  data/store.ts (the same seam the Reddit version used); Cloudflare Workers + D1 free tier (no pausing; Supabase's
  free plan pauses after a quiet week). Cost for a family: $0/month. A shared code keeps strangers out but isn't
  real security: game scores only.
- **Next game is unclear (Karo, Dec 24):** after the Bay, the "next" suggestion says something like "Try December 5"
  with no reason why. Karo will look at that screen and mock up what she wants; then go through it together.
- **Fixed Dec 22:** the stray text by row 1 was the anchor legend, covered on wide screens whenever the Morning /
  Noon switch made the head taller (every game, not only replays): the head's grid row now grows with it.
- **Replay, iPad (Chrome, ~1180 wide), Noon fleet:** a stray bit of text ("…ight …") peeks out between the key
  panel and the fog card by row 1. It's probably the mode description line ("Bay (easy): an anchor under each ship
  tells you…") under the taller noon head, half covered by the panel. Check the head height with the board switch
  in replay too.
- **Question to answer (Karo, Dec 21):** when and where do the albatross and the red and blue lobsters show up now
  while playing? The plane flies over during a game; these should turn up during the game too. Lots changed (the
  harbor, two boards), so check every rare sighting's trigger and where it appears: in the game, on the win screen,
  in the harbor.
- **Next piece, planning (Karo, Dec 22): separate animals for the Bay and the Open Sea** (builds on the Dec 21 note below)
  - Whale (1) and beluga (2) stay in both, but the Open Sea ones look a little different (other colors; maybe the
    Open Sea beluga blows a rainbow ring).
  - Bay wins are mostly 3 or 4, so pick the best animals for those spots. 5 and 6 get slightly different animals,
    maybe the seahorse at 5. The Bay keeps pink seahorses; the Open Sea seahorses come in many colors.
  - Cut the Bay from 6 rows to 5: with 6 you can't lose (five one-ship rows show every spot, so row 6 always wins).
  - Karo, later Dec 22: take the manta out of the Bay. Open Sea gets interesting fish, other sharks, deep-sea
    creatures people love to see (mid-water swimmers, not bottom ones like crabs). Open Sea wins mostly land 4–9,
    rarely 10. The last-row animal should go with the walrus (Bay) / pink walrus (Open Sea) theme. The Bay seal
    sits on the rock.
  - Claude's sketch (Dec 22 chat): Bay = whale, beluga, sea otter, octopus, seal (last row, with the walrus),
    turtle, pink seahorse. Open Sea = blue whale, rainbow-ring beluga, manta, hammerhead, whale shark, sunfish,
    sailfish, jellyfish, many-color seahorses; narwhal on the last row with the pink walrus (Arctic pair).
  - Karo's picks (Dec 22, after the mockups in docs/mockups/animals-2026-12-22.html): Bay = whale, beluga,
    octopus, seal on the rock, pink seahorse (last row); the baby turtle replaces the sea turtle (maybe 6th). Theme:
    baby animals in the Bay, more serious ones in the Open Sea (seahorses aside). Loved: Dumbo octopus, rainbow-ring
    beluga, baby turtle. Round 2 fixed the anglerfish, narwhal tusk, whale-shark eye, sea dragon, and gave the
    rainbow spout one color per jet. Round 4: the spout and beluga ring are iridescent (pastel shell / soap-bubble
    colors: pink, gold, mint, sky, lavender), so they read as whimsy, not a flag. A squid could come back too.
  - Art rule (Dec 22, from the big seahorse test): wherever two parts meet (necks, fin roots), either draw them as
    one continuous outline, or add a bridge shape behind them (filled, no outline). Watch strokes: two outlined
    shapes overlapping leave a seam line.
  - **Karo's plan (Dec 22 evening):**
    - Bay (5 rows, cut the 6th): 1 whale, 2 beluga, 3 octopus, 4 pink seahorse, 5 baby turtle.
    - Open Sea: 1 whale, 2 beluga, 3 manta, 4 squid, 5 shark, 6 sailfish (she wrote "5" twice), 7 narwhal,
      8 glowing jellyfish, 9 turtle (the old sea turtle), 10 seahorse (many colors).
    - Dumbo octopus visits the Bay if the Open Sea is unplayed; anglerfish visits the Open Sea if the Bay is unplayed.
    - Visitors in both harbors by weekday: seal Sat + Sun; leafy sea dragon Mon + Thu; sunfish Tue + Fri;
      humpback or whale shark Wed.
    - Open questions: scores past the last animal (hints push Bay past 5, Open Sea past 10); when "unplayed" is
      judged; humpback vs whale shark on Wednesdays; weekday from the puzzle's date; harbor room; saved badges.
  - **Step 1 built (Dec 22, branch `sightings`):** rules/sightings.ts holds the ladders, the beyond animals (Bay:
    Dumbo, Open Sea: anglerfish), the weekday visitors (Wed = whale shark for now) and the share parrot (blue macaw).
    New drawings in art/Creature.tsx; the Open Sea draws the whale, beluga and seahorses its own way (`harbor` prop).
    Daily Bay is 5 rows. Your fleet shows a placeholder: a Bay row and an Open Sea row. New animals use the shared
    bob, and in the harbor a plain middle lane (layout.ts NEWCOMER). Next: 2 the real fleet view, 3 visitors in the
    harbor, 4 the parrot on share.
  - Dec 22: narwhal and shark swapped (narwhal 5, shark 7: the narwhal is rarer). Animation idea for later: the
    jellyfish, squid and Dumbo octopus move by squish-and-propel (squeeze, burst forward, coast).
  - **Steps 3 and 4 built (Dec 22):** visitors swim right to left, above or below the day's animal (layout.ts:
    visitorPlace); the seal takes his rock. Wednesdays alternate whale shark / humpback (new drawing). The blue
    macaw flies to the lighthouse grass after Copy result (remembered per board). New animals have their own depth
    and speed (layout.ts ANIMALS). With reduced motion, swimmers rest a third of the way along their path (animals
    left, visitors right). Squish-and-propel built for the jellyfish, squid, Dumbo octopus (cards and harbor).
  - Dec 22 late (built): the whale shark swims back-to-us (top view) the whole way in the harbor (a roll and a
    true morph were tried; neither gave the illusion); the humpback waves his flippers; the sunfish sunbathes
    (rises, flops flat on his side at the surface, rights himself). Visitors now: Mon pufferfish (puffs up, spines out,
    shrinks back), Tue/Fri sunfish, Wed humpback, Thu sea dragon, Sat whale shark, Sun seal.
  - **Idea (Karo, Dec 22): the one-year ending.** After a year of winning, the win harbor becomes the kitchen sink:
    every rare sighting at once, both walruses waving. "Such a cool ending to the game." It comes back every 365 days
    (Karo, Dec 22). The day after, the Fleet Admiral
    trophy sinks to the sand at the bottom of the harbor and sits there forevermore. Once won, tapping the sunken trophy
    toggles the harbor between the kitchen sink and that day's regular view. When built, add test addresses
    for each (e.g. a `&trophy` preview option for the sunken trophy), so it can be seen without seeding 960 days.
  - **Later experiment (Karo, Dec 22): make the Dumbo octopus even cuter,** from her reference photo: a rounder
    dome head, ear fins set high and flared out like little elephant ears, small widely spaced black eyes, a soft
    peachy-orange body, and webbed arm tips that curl up at the ends.
  - Not yet: practice or play against an AI.
- **Idea, undecided (Karo, Dec 21):** make the Bay and Open Sea harbors look different. Maybe the lighthouse colors
  and some animals' colors; maybe different animals for each; maybe more animals. Right now the animals only go up
  to 8 guesses, so a win in more than 8 always gets the seahorse. Just a note for now.
- **Harbor preview Options box, dusk look:** the values (dd) are nearly invisible: pale text on the light card.
  Use a text color that pairs with --card-paper in every look (harbor-scene.css, .harbor-preview__options).
- **Done Dec 22: tidied the repo's top level and refreshed the README** (checks in tools/checks/, one-off scripts
  in tools/one-off/, kitchen sink in dev/, old notes in docs/archive/, references in docs/reference/). The plan was: Too many loose files at the root. Move the check scripts
  (func-check.js, steady-check.js, review-check.js, visual-check.js, visual-diff.py, css-check.py, style-diff*.{js,sh},
  console-streak-testing.js) into a tools/ or checks/ folder; notes (NEXT-UPDATES.md, SWEEP-CHANGE-NOTE.md, TESTING.md)
  into docs/; reference files (docs/reference/reddit-api.reference.ts, sample-user.json, kitchen-sink.html) into docs/reference or
  dev/. Keep only what the build needs at the root (index.html, package*.json, tsconfig*, eslint, vite config,
  README, License). Update every path that points at them (README, AGENTS.md, TESTING.md, the scripts themselves).
  Then refresh the README: what the game is now (the web game with two boards a day, the harbor win screen, the
  Bay and Open Sea animals, weekday visitors), how to run and test it, and where things live after the tidy.
- **Later (Karo, Dec 23): the daily visitor enters a few seconds after the win screen begins,** so the eye goes to
  the day's sighting first (today visitors start mid-crossing, at the same moment as everything else).
- **Feedback on the harbor win screen (shared by Karo, Dec 23).** Verdict: "closer to a collectible diorama than a
  loot box"; winning gives the ships somewhere to go after the fog; it ties the boats, animals, streaks, visitors and
  rare sightings into one little world. Two presentation issues to fix later:
  1. **Why each animal is there isn't clear** to a first-time player (they may look decorative). A small, calm line
     would do, e.g. "Today's sightings: Octopus · Humpback whale visiting" and "Your Paper boat is at the pier ·
     Kayak waits ahead", or brief labels on the animals during the reveal.
  2. **The results sheet covers the scene too soon** (it rolls up after 4 s: HarborResults.tsx, ROLL_AFTER). Leave
     "Fleet found · Score 3" collapsed by default and let the player open the results, or let the harbor breathe
     much longer. "Trust the harbor more."
  3. **One sentence to explain it**, in How to play or under the first completed scene: "Every voyage leaves a
     different harbor behind. Your fleet, score, streak, sightings, and the day itself shape the scene." (From "cute
     random animals" to "I made this version of the harbor.") Name the feature **Today's harbor** (understated; the
     phrase is already used). Other names considered: Harbor Postcard, Voyage's End, The Homecoming.
- **Keep:** Karo loves the gray look for a replay that doesn't count (styles/skin/carried.css, `.is-replay`). Don't lose
  it in the CSS refactor.
- **Harbor, Safari:** check on the iPad that the next boat and the sand shadows now show gray (they use SVG filters
  since Dec 19, because Safari ignores CSS filters inside the drawing).

## Testing docs (Karo, Dec 18): DONE Dec 19 (only ?answer= works outside localhost; starred in TESTING.md)
- Check which test add-ons (?test, ?fresh, ?seed, ?add-rare…) work only on localhost and which work in other places
  too (TEST_HOSTS in src/data/config.ts). We think only one works elsewhere. Make docs/TESTING.md say so plainly,
  with a star on the ones that work outside localhost.

## CSS rethink (Karo, Dec 18): started on the `css-refactor` branch; the plan and progress are in docs/CSS-REFACTOR.md
- **Why:** six weeks in, dusk still turns up problems, and more themes may come. Karo doesn't like BEM (a class on
  everything, everything styled and checked one by one).
- **Her plan:**
  - Drop BEM. A few top-level component classes (board, row, tray…), styled by nesting inside them (native CSS
    nesting, or Sass/Less if it helps).
  - A base sheet of plain-element styles, like Water.css or Skeleton, with a kitchen-sink page showing every element,
    styled in our palette for day and dusk.
  - A theme sheet per look (colors, font sizes, button colors…) feeding the base styles; then the components on top.
- **Claude's notes (Dec 18 chat):**
  - The main cause of dusk bugs is the many one-off color variables with per-component dusk overrides. Use a small set
    of shared roles that every theme fills in.
  - Native nesting now works in current browsers. Let the build flatten it for older ones, so no preprocessor is
    needed.
  - Keep nesting shallow, use classes (not IDs), and use @layer / :where() so specificity stays flat.
  - The kitchen-sink page doubles as an automatic day/dusk screenshot check.
  - Order: roles → base → components, one screen at a time, compared against screenshots.

## Testing notes (Karo, Dec 17–18): notes only, not now
Win screen
1. When no new boat is earned, use the boat spot for moment awards (sand dollar, albatross, crab and so on), rotating
   if there are several.
2. If the sea creature is a repeat (like the seal), show the moment award on that side instead.
3. Open question: a first-ever creature plus a first-ever moment award in the same game. Make sure both get seen,
   maybe by rotating.
4. Mobile: stack the boat and the sighting vertically, with a small arrow that snaps down to "next up". Make it feel
   like a celebration, not a dashboard.
5. Check whether several boats can still arrive at once under the new rules. If not, the multi-boat scroll may not be
   needed.

Loss screen
6. Show "had safe passage today" on losses too (for example, 0% (0 of 1)), and check that losses count in the total.
7. The "No sighting" card's faint seahorse doesn't fit. Put the text over it, or show a gray outline of something still
   earnable after a loss (like the hermit crab).
8. ~~"Still lost in the fog" text nearly invisible~~ (done Dec 18 on web, dusk).
9. The title at the top of the result panel is cut off.

Board
10. ~~Log guess dim until full, bright when ready~~ (done Dec 18 on web; day already did this).

Reddit only (not a web bug)
11. On iPad, rotating leaves the game cropped with a big white area. Check whether Devvit can respond to rotation.

## After the next batch of changes (Karo, Dec 17)
- **Code review:** once the next batch is done, review all of it: the boat and animal animations, the harbor, the rewards
  rules and the results cards. Keep it tidy and consistent.

- **Seahorse head clipped on desktop only (Karo, Dec 18):** its rise cuts the head off under a border on the
  desktop browser (likely Safari); fine on the iPad. Low priority; not reproduced in Chromium.

## Ideas (Karo, Dec 17 late): notes only, not now
- **Wave lines on grey ships** look bluer or darker than the ship and stand out. (Dec 18: made fainter on boats not
  earned yet; check it on the iPad.)
- **Animal sightings come alive** (first version built Dec 18, with a TEMPORARY preview in Animal sightings: all
  move when none is picked, or tap one. Once Karo has reviewed them, remove the preview so only the animal you just
  sighted moves, on its results card). Each with its own move:
  - Seahorse: a little twirl upward, then sinks slowly.
  - Seal: a ball bounces in, bounces on its nose, and it noses the ball back out of view.
  - Sea turtle: a crocodile roll.
  - Octopus: eyes glance left and right, checking out the scene.
  - Shark: already good; make it a bit more intense, a Jaws-style back-and-forth, a little aggressive.
  - Manta ray: floats off the screen; its fin circles along the top, then it comes back down into view.
  - Beluga: a little jump in place, like breaching and dropping back down.
  - Whale: a tail wiggle, and a livelier, more dynamic spout.
- **More animals come alive** (built Dec 18, in the same preview): albatross (two flaps, a glide, two flaps),
  nautilus (tentacles wave one by one), crab (castanet clacks, a leg lifts), hermit crab (out of its shell, walks off,
  back in, rests, off again), walruses (rear up and clap), lobsters (tail-flick swim), starfish (unfurl and zip back),
  sand dollar (turn, pause, turn back). Barnacle stays put. To see the rare ones on localhost: ?test&add-rare=all.
- **DONE Dec 19:** the hermit crab now exits left and comes back from the right.
- **Hermit crab direction (Karo, Dec 18):** it faces left, so it should exit to the left and drop the shell, then come
  back in from the right and pick the shell up (now it's the other way round).
- **DONE Dec 18 (after Karo's review): the temporary preview is gone.** Animal sightings in Your fleet stay still; each
  animal moves on its results card. A won rare-sighting card toggles its move with a tap (InfoCard `pressed`,
  aria-pressed). Original notes:
- **Rare sightings after the review (Karo, Dec 18):** a rare sighting plays its move when you first get it. In Your
  fleet, tapping a won rare-sighting card turns its move on, and tapping again turns it off, as a little easter egg.
  Not won yet: no move and no toggle. This replaces the temporary preview for the rare sightings.
- **DONE Dec 18 (Karo decided): when a boat is won too, the animal on the win screen stays still, unless it's the
  first time that animal has been sighted** (ResultsPanel: firstSighting from the fleet's sighting counts; is-still).
  Earlier notes:
- **When animals move on the win screen (undecided):** only showing it the first time was ruled out, because you
  might miss it. Options: (a) the animal moves only when no boat was won that day; (b) the boat moves first, and the
  animal starts a few seconds later.

## Rewards rethink (Karo, Dec 17 night): talking it through, nothing changed yet
- **Dec 18: the plan is in docs/REWARDS-PLAN.md** (questions for Karo first, then its own branch).
- **The flaw:** after a broken streak, wins keep counting while the 30-day streak rebuilds, so two boats can land on
  back-to-back days (boat B on day 30 of the new streak, boat C the next day).
- **Karo's direction so far:**
  - The goal is a reward about every month, and never more than 30 days to rebuild.
  - Bay: the Houseboat on day 30, the next on day 45, then every 30 days. Open Sea: every 30 days. Playing both, a
    boat (and its 2 golden spyglasses) comes about every 2 weeks.
  - Streaks required for the first 2 months, with fewer repairs. After that, boats come from total games, with no
    streak.
  - When streaks end, trade leftover repairs for golden spyglasses, and retire repairs.
- **Decided (Dec 17):**
  - Bay and Open Sea looks go on their own schedules; people can take or leave the color variety.
  - After month 2, the next boat is 30 wins after your last boat in that game, so boats never bunch.
  - Repairs in the first 2 months: days 4, 25 and 40, each mending 1 day.
  - After month 2 the streak is for bragging rights: show the top streak, e.g. "4 people tied for a 32-day streak"
    or "potato_force holds the lead with a 44-day streak". This needs shared data, so Reddit only (Redis); the web
    version saves on one device and can only show your own best.
  - Your best streak shows on both versions (Reddit and web). The leaderboard line is Reddit only; the web version
    leaves its space blank.
  - When month 2 ends, each leftover repair becomes 1 golden spyglass, up to 2.
- **DONE Dec 19:** "Harbor score" on the results card is now "Everyone today" ("Everyone" on past days); the fleet's
  averages table has a "You" heading over Guesses / Hints / Score and "Everyone" on its own.
- **Harbor averages are unclear:** on the results card, the "Harbor score" is everyone's average for the day; in the
  fleet view the numbers are your own. Make the difference obvious (e.g. "Everyone today" vs "You").

## Next (Karo, Dec 17 night)
- **Mode tab colors:** Bay, Open Sea and Practice each get their own color when chosen, and Open Sea stands out most
  (it's the showcase). Mockups made: A, Open Sea burnt peach; B, Open Sea gold. Both have Bay sea green and Practice
  slate. Karo is still deciding.
- ~~**Results cards, bigger art and fewer words**~~ (done Dec 18: art 2.8×, centered; "Sighted in 6"; "Next up:
  Houseboat"; one line, whichever is further from done: "5/30 day streak" or "38/45 Bay wins". Kept the picture above
  the name; Karo's list had the name first, so check which she prefers.) Karo's layout: animal and boat bigger and more centered.
    Sighting card: "Sea turtle" / art / "Sighted in 6" / "See your sightings".
    Next-boat card: "Next up: Houseboat" / art / "5/30 day streak" / "See in fleet".
  This shows the current streak (today nothing says a streak broke). Open question: the boats past the first month
  need wins as well as a 30-day streak, so the card needs a short way to show wins when they're what's left.
- **The results screen still feels busy overall** (Karo, Dec 17: just noting it, no plans yet). On it: the score row (5
  numbers), the score formula line, two cards, Next, Keep playing (3 buttons), This game (2 buttons), Replay.
  Karo likes having the next actions there, but they look like a lot and don't call to action well enough. Thought:
  every button looks equally important, so nothing leads. Maybe one clear main button, and the rest quieter.
- ~~**Sea turtle art:** back leg mirrors the front~~ (done Dec 18).
- ~~**Maybe:** ships you haven't won yet stay still~~ (done Dec 18: only won ships and the next one move when tapped) when tapped in Your fleet (no come-alive animation), so moving is
  something you earn. The one exception is the next ship to win (still grey): it comes alive as a preview of what's
  coming.
- **Maybe:** let a winning boat land first, then come alive (right now its parts start moving while it sails in).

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

## The day boundary (Dec 13)
- The web version now starts a new day at midnight New York time (`NEW_GAME_ZONE` in data/config.ts). Reddit's
  stays on midnight UTC (7pm Eastern), which made two players need a repair after playing Saturday afternoon and
  Sunday evening. For Reddit, players are worldwide: keep one fixed day for everyone, but say when it turns
  (a "Next fleet in 3h 12m" countdown on the finished screen, and a line in How to play).
