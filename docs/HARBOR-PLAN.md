# The harbor scene: the plan (Dec 19)

A new win screen. Instead of a stack of cards, a small painted harbor tells the story of today's win: the fleet you
just found, today's animal, today's moment awards, and your newest boat at the pier. The score and the rest of the
information come in over it (to design later). Branch: `harbor` (from `rewards`, since it uses the new boat rules).
Nothing is built yet.

Mockups (made from the game's real drawings): `docs/harbor/mockup-layout.png` (the agreed layout, every actor),
`docs/harbor/mockup-days.png` (a whale day, a seahorse day, storm), `docs/harbor/mockup-pass2.png` (earlier pass).

## What's in the scene

Only today: it never shows everything, so most days are calm (one animal, maybe a moment award or two).

| Part | Where | Notes |
|---|---|---|
| The lighthouse | On a low cliff of land coming in from the left edge | Red and white stripes (the Reddit splash art); garnet and lilac at night, with its beam |
| The pier | At water level, against the cliff | Always holds your **latest boat**: today's new one, or else the last one you won, in color |
| The next boat | A small gray ghost in the fog, past the fleet | |
| Today's fleet | Small, out on the horizon, **facing left, toward the harbor** | The 4 or 5 ships you just found. In play every ship faces right (heading the wrong way, lost in the fog); when you crack the code they turn and sail left. The harbor is where they were turning toward. Easy may become 5 ships too: there's room |
| Sky | | The albatross (the only bird) |
| The seal's rock | A lower rock in front of the cliff, in the water, at the lighthouse's foot | The seal (with its striped ball); the crab fits on it too |
| The pier itself | | The walruses lounge on it, behind the boat; the barnacle clings to a post |
| The surface | | The whale (huge: it's a one-time event, so it fills the harbor), the beluga |
| Mid-water | | The manta, shark, turtle, octopus, nautilus |
| The sandy bottom | | The hermit crab, lobsters (red and blue), starfish, sand dollar |
| The seahorse | Mid-water | A little school of five in fleet colors: the most common win made fun |

The looks are the weather: Light is a sunny day, Dusk is dusk, Storm is a stormy night. (Wind, snow and the like
could come later as rare treats.)

Sizes go roughly by real life: whale > beluga > shark, manta > turtle, octopus > seal > seahorse.

## How it's organized (so a tweak is cheap)

Three layers, each with one job:

1. **What's in today's scene: rules only.** `rules/harbor.ts`: `harborScene(result, progress)` returns the cast
   (pier boat and whether it's new, the next boat, today's fleet, the animal, the moment awards, the look). Pure, no
   new saved data: everything comes from facts the game already keeps. Unit tests for each kind of day.
2. **Where things go: a layout table.** `screens/harbor-scene/layout.ts`: the spots (sky, perch rock, pier, horizon,
   surface, mid-water, sand) and, for each actor, its spot, size and position, in one fixed design space
   (a viewBox). Moving the nautilus is one number in one row. Sharing rules live here too ("the crab moves to the
   far side of the rock when the seal is there").
3. **How it's drawn: components.** `HarborScene` draws the backdrop (sky, cliff, lighthouse, pier, water) and places
   actors from the table, reusing the game's `Boat`, `Creature` and `Scenery` drawings (no copies). Backdrop colors
   are theme roles in `theme.css`, so Light, Dusk and Storm come free. Written in the new CSS style from day one
   (nested, roles only): the first real test of the CSS refactor's phase 6.

**Your boat comes alive at the pier** with its own moving parts, as on its card (Karo, Dec 19): the paddle
steamer's wheel turns, stacks puff, sails ripple, the lightship's lamp glows, the cargo ship's lobster dives.

**Motion** lives with the rest in `styles/animations.css` (a Harbor group): animals drift slowly across their zone
with their own move, ships bob at anchor, the pier boat rocks, the seal bops its ball. Reduced motion respected.

**Phone, iPad, desktop.** The scene is one SVG drawing with a viewBox, so it scales cleanly. Two shapes, chosen by
the scene's own shape (`useFrame.ts` watches its box), not by guessing the device, so an iPad turning sideways just
works:
- **Tall** (phones, iPad portrait): the scene above the information.
- **Wide** (iPad landscape, desktop): a wider scene, the information beside it or over it.
Most spots just scale; a few rows (the horizon fleet's spacing, say) get a wide value.

**Also built in:**
- A spoken version for screen readers: one line telling the scene's story ("Your Canoe sails into the harbor. A
  seal plays on the rocks."). The drawing itself is hidden from them.
- Motion pauses when the tab is hidden or the scene is scrolled out of view.
- The switch-over: the current win screen stays until the harbor is ready; until then the harbor is behind a test
  add-on. Nothing is half-built in real play.
- Picture checks for a few scenes: a calm day, a busy day, a whale day, a loss, Storm.

## The preview page

`?harbor=` shows any scene, without playing a game, **on any address** (the live site too, so Karo can check it
on her phone and iPad). It only draws a picture and never saves anything; easy to take away later.

- One comma list of names; every name is unique, so the page knows what each is:
  `?harbor=whale,crab,canoe` = the whale, the crab, and the Canoe at the pier.
- Options that need a value get their own name: `&boat=houseboat` (the boat at the pier), `&next=raft` (the gray
  ghost), `&look=storm`, `&frame=wide`, `&fleet=5`. A boat named in the comma list goes to the pier too; `&boat=`
  just says it plainly.
- Any boat, animal and moment award can be called up this way, so every drawing can be checked in the scene.
- Example: `?harbor=seahorse,albatross,gondola&look=storm`.
- It shows the tall and the wide frame together, so both can be checked at once.

## Build order (small steps, each checked)

1. The cast (`rules/harbor.ts`) and its tests. **Done Dec 19.**
2. The stage: backdrop (both frames), layout table, the preview page. Everything still, no actors yet.
   **Done Dec 19** (`screens/harbor-scene/`; colors are `--scene-*` roles in theme.css, for Light, Dusk and Storm).
   The folder is `harbor-scene`, not `harbor`: "harbor" already names the Harbor log and the harbor light.
3. The pier boat and the fleet: docked boat, the sail-in, the ghost of the next boat, the fleet on the horizon.
   **Done Dec 19** (`HarborBoats.tsx`, spots in `layout.ts` BOATS; motion at the end of `styles/animations.css`).
4. One animal or award at a time, each placed, sized and animated, and checked before the next: the seahorses, then
   the seal and its ball, and so on through the cast. **Seahorses done Dec 19** (`HarborAnimals.tsx`, places in
   `layout.ts` ANIMALS: a school of five drifting across, each bobbing). Also: the pier's little ladder.
   **The seal done Dec 19**: on his rock, bopping his ball; it drops from the lighthouse lamp and goes back up into it.
   **The turtle done Dec 19**: a slow glide across mid-water; once a crossing, out past the pier, it swims up to nibble the top of the near water.
   **The octopus done Dec 19**: pushing its way along the sand (squash, spring, settle), eyes glancing about.
   **The shark done Dec 19**: the fastest across, weaving, with a lunge now and then.
   **The manta done Dec 19**: gliding in slow waves through the upper water, wings beating, banking.
   **The beluga done Dec 19** (a win in 2, so a little extra): blows bubble rings that float up; once a crossing, out
   past the pier, it leaps clear of the water.
5. The busiest days: the biggest animal with every award. **Checked Dec 19**: the beluga, every Bay award, the
   starfish parade, three dolphins and the Houseboat sailing in all fit in both frames, with no changes needed.
6. On the results screen, behind a test add-on: the sheet, the swipe, the harbor sliding up.
   **Working Dec 19** behind `?harbor-win` (any address): the harbor fills the screen and plays; after 4 seconds the
   results roll up over it (each part on its own card, the harbor showing between); swipe or tap the handle to
   hide or show them. The cast comes from the real game (useHarborCast + api.loadHarborFacts). The old win cards
   are replaced; the repair offer stays as a card. Browsers 900px wide or more (desktop, iPad sideways): the harbor
   breaks out of the game's column to a wide picture (so it takes the wide frame) and the results are a column down
   the middle (harbor-scene.css, the @media rule). The top bar stays where it is: the harbor scrolls it off screen, and scrolling up brings it back (Karo, Dec 19).
7. The whale day (its own step). **Done Dec 19**: it rises in the middle, spouting; the fleet splits (two left, the
   rest right, riding up and sliding off); the pier is knocked askew; your boat bobs aside. Then it all settles and
   the whale stays up, breathing and spouting. The pushes are rows in layout.ts (BOATS whale).
8. The loss harbor and the ghost ship (its own step). **Done Dec 19**: the ghost ship haunts the empty harbor in a
   20-second loop: drifts in from the right, fades away, turns up further left hovering high above the water,
   wanders, spins round, sinks, drifts off, comes back; its cat-head sails swish. Slow fades only. Places in
   layout.ts (BOATS ghost); on the results screen it plays once the fleet is shown.
9. A tweak pass on phone, iPad (both ways) and desktop. Then it replaces the old win screen.
   **The default win screen from Dec 19** (Karo). The old one is kept at `?harbor-win=old`. Built in: the spoken
   line for screen readers (harborStory.ts, tested) and motion pausing while the tab is hidden or the harbor is
   scrolled out of view. The fleet on the horizon stays still (not won yet).

**How each actor's motion is written.** Each actor gets its own block in the Harbor group of `animations.css`, so
editing the seal never touches the seahorses. Simple moves most of them share (drift across a zone, bob at anchor)
are written once and used with the actor's own speed and distance; anything special (the seal's ball, the ghost's
haunting) gets its own keyframes in that actor's block.

## Open questions

- The tall frame (phones) is its own painting, not the wide one shrunk (`docs/harbor/mockup-phone.png`): the
  lighthouse half off the left edge, bigger actors, the fleet staggered on the far water (some nearer, some
  further), the pier and seal's rock in the near water, and the deep water and sand filled. Still to agree.

## Decided

- Ship direction: the horizon fleet faces left, toward the harbor, the same turn the ships make when you win.
  (The mockup's flip didn't take; the build flips them for real.)

- A new boat sails in: the first time you win a boat, it enters from the right and glides in to the pier, crossing
  in front of whatever is out there (ships, animals: no dodging). After that day it just sits at the pier. Reduced
  motion: it's already docked.
- The whale is a spectacle (it means a win in one guess). It's too big for the harbor, and that's the joke: it
  surfaces in the middle and shoves everything aside. The fleet splits, 2 ships one way and 3 the other (some ride
  up over its back and slide off), the pier gets knocked askew, and your boat bobs beside it, untouched. Nothing is
  wrecked: things get pushed, tilted and splashed, then settle. It's a set of whale-day positions in the layout
  table (a variant), not separate code.
- A loss gets a harbor too: the ghost ship haunts it, a little joke to soften the loss. It drifts in from the right, fades out, turns up
  somewhere else further left, hovers a bit above the water, maybe spins round once: vaguely weird, never frantic.
  Safe for everyone: slow fades only (no flashing, nothing faster than about one change a second), gentle moves, and
  with reduced motion it just sits quietly, half see-through. Usually no animal (an albatross won earlier in the
  game could still show). The pier is empty on a loss: no latest boat, no next boat. The ghost ship is the star.
- The loss flow: the harbor waits until the game is over. "Keep trying" plays on (a replay; the first game is what
  counts), and when it ends, won or given up, the ghost harbor plays. "Reveal the fleet" shows the fleet on the board
  for a few seconds, then the ghost harbor. The loss harbor has no fleet on the horizon (the board still has its
  button to look back at the answer): just the ghost ship, the star.
- Practice keeps its own small pop-up (the floating animal and Play again). The harbor is for the daily game: it's
  the reward for showing up, which is what makes it special.
- When the seal is on his rock, the crab goes onto the pier instead (layout table: `ifSeal`). The seal sits higher,
  on the top middle of the dark rock, his own little rock in the same color, so he's simply lying on it (Karo's
  markup, Dec 19).
- Busy days: no cap. A win brings one animal (seal, manta, turtle, octopus, seahorses, shark, beluga, whale) plus
  any of the moment awards (albatross, crabs, lobsters, walruses, nautilus, starfish, sand dollar, barnacle). The
  busiest day is the biggest animal plus every award; we'll check those on the preview page and tweak the table.
- Swiping the sheet up slides the whole harbor up with it (by about the sky's height), so the lighthouse, the fleet
  and the pier stay in view above the cards. No shrinking: the animals keep their size and keep swimming below.
- Bay and Open Sea each get their own harbor, as the win screen works now: pick a game, see its harbor. The crab and
  nautilus (earned by the two games together) show in both of that day's harbors (Karo, Dec 19).
- Archive games get a harbor too, with the latest boat you've earned at the pier and the next boat in the distance.
  Animals and moment awards show as usual (an archive whale gets the whole show). Only boats don't move forward.
- The boat sails in on the day you win it, every time you open that harbor that day (rewatch as often as you like).
  After that day it's already docked. No new saved data: "won today" comes from the boat's own date.
- The information is a sheet over the scene, like credits rolling up: the harbor plays first, then the sheet slides
  up. Swipe it down to just enjoy the harbor, back up to see it again. The sheet's background is clear and its cards
  are opaque. It holds what the win screen has now, minus the old win cards (the harbor replaces them): the score
  and stats, the repair offer, sighting notes, Next, Keep playing, This game. Mockup first.
- More than one of an animal: the more often you've sighted it, the more come. **Seahorses: one per sighting, up to 4
  (done Dec 19).** Later maybe 2 or 3 sharks or mantas, 2 octopuses, 3 turtles; only ever 1 whale or beluga. Each is
  just more members in the animal's row of the layout table. The cast carries `sighted`; the results screen will
  fill it from the sightings counts it already loads (useResultsData).
- Depth (Karo, Dec 19): the lighter water is further out, the darker water near. An animal that comes up stays in
  the darker water (the turtle nibbles at its top edge), or it would have to shrink to look far away.
- Maybe later, if the seal needs a showier entrance: he rolls in on a giant beach ball in front of the lighthouse,
  down the stone steps and onto his rock; the ball rolls off, sinks and is gone. Not needed yet.
- **Done Dec 19:** a stone path from the pier to the lighthouse, redrawn from Karo's markup: staggered stone steps climb
  left from the pier's end along the rock (off the left edge on a phone), then a second flight to the door (layout.ts
  stage `steps`; stone colors are theme roles): up onto the seal's rock, a little landing on its back
  half (the seal keeps the front), then steps curling round the cliff to the door. Backdrop rows in the layout table.
  After the animals.
- Dolphins (Karo, Dec 19), swimming the other way, right to left with the ships, unlike every other animal:
  - The rescue dolphin on the day a streak repair is used.
  - Streak dolphins: 1 at a 10-day streak, 2 at 20, 3 at 30, then round again (1 at 40, 2 at 50, 3 at 60 ...).
    Never on a day a boat comes: then they come the next day instead.
  - Decided: a boat in either game pushes them; they swim in both harbors that day (today's games only).
  - Streak dolphins only after the streak months (60 days played, when repairs retire): a little delight to keep
    the harbor interesting once the loot slows down. In the streak months, only the rescue dolphin.
  - The rescue dolphin swims in front of the boats, leaves its life ring floating by your boat on its first pass,
    and swims on in just its nurse's hat (the ring stays). Dolphins swim in front of the boats.
  - **Done Dec 19** (rules/harbor.ts dolphinsToday, tested; preview: `dolphin&dolphins=2`, `rescue-dolphin`). The
    results screen fills streak, days played and "repaired today" from what it already loads, in step 6.
- The moment awards, in 2 or 3 batches, simple moves only (Karo, Dec 19).
  **Batch 1 done Dec 19**: albatross (gliding across the sky), walruses (breathing on the pier, behind your boat),
  barnacle (clinging to the last post), crab (scuttling on the seal's rock). Places: layout.ts AWARDS.
  **Batch 2 done Dec 19**: nautilus (pulsing along mid-water), hermit crab (plodding across the sand), lobster (red
  in the Bay, blue in the Open Sea, scuttling on the sand).
  **Batch 3 done Dec 19** (rules/harbor.ts shoreFor, tested; layout.ts SHORE; preview `&log=3`, `starfish`,
  `&shore=resident`): starfish (Bay) and sand dollar (Open Sea), Karo's easter egg:
  - While working toward one: a pale cream shadow on the sand for each Harbor log win so far in that game (1 to 4).
  - The day the 5th brings it: all five swim across, in color (that day only).
  - Forever after: one starfish sits on the sand in the Bay's harbor, one sand dollar in the Open Sea's.
- Hull contrast (Karo, Dec 19): at dusk the Canoe's dark green hull nearly vanished into the water. **Done Dec 19**:
  a soft light edge round every boat in the harbor (pier boat and fleet), its color a theme role per look
  (`--scene-hull-edge`). In every look it is the sky's own color: an edge against the water, nothing against the sky
  (Karo: an oar glowing in the sky looked odd).
- Later (day 2): touch things in the harbor and they react (an animal swims faster for a moment, and so on).
