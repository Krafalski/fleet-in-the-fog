# Fleet in the Fog

![Fleet in the Fog: a little sailboat crossing a foggy sunset harbor, past a lighthouse](assets/cover-lighthouse.png)

A daily code-breaking puzzle at sea: Mastermind with ships, drawn and animated by hand in SVG and CSS.

**Play it:** [karolinrafalski.com/fleet-in-the-fog](https://karolinrafalski.com/fleet-in-the-fog/)

A fleet is crossing the foggy harbor. Name each ship and its place in the line before you run out of guesses.
A new fleet sails in at midnight, and another at noon.

- **Bay** (easy): 4 ships, 5 guesses. A mark under each ship tells you about that ship.
- **Open Sea** (hard): 5 ships, 10 guesses. The same marks, but only as totals at the end of the row.
- **Practice**: a fresh random fleet every time, never counted. Play it like the Bay or the Open Sea, or make your
  own: marks under each ship (4 to 8 spots, one guess more than the spots, up to 8) or totals only (4 to 6 spots,
  two guesses a spot). Its animals follow the marks, and its ladders run on past the daily ones, to a rare visitor
  found only here.

Six kinds of ship, and ships can repeat. Your score is guesses plus hints; lower is better.

## When the fleets sail

A game day runs from midnight to midnight, New York time (data/config.ts: `NEW_GAME_TIME`, `NEW_GAME_ZONE`).
Each fleet is "today's" for 24 hours:

- **The Morning fleet** (one Bay, one Open Sea) opens at midnight and is today's until the next midnight.
- **The Noon fleet** (a second Bay and Open Sea, with their own fleets) opens at noon and is today's until the next
  noon. So between midnight and noon, the Noon fleet tab opens yesterday's noon board, still the current one
  (rules/game.ts: `currentNoonDay`).
- **After that**, a fleet becomes a past day. It stays playable in the Harbor log forever, and counts for animal
  sightings and averages, but not for the streak.

**The streak counts days:** win either fleet while it's current and its day is yours. A noon board won the next
morning still saves its own day (Dec 24's Noon fleet, won at 9 a.m. on Dec 25, counts for Dec 24). Winning both
fleets doesn't count twice. (The plan behind the two fleets: docs/TWO-BOARDS-PLAN.md.)

## What you get for playing

No coins, no loot boxes: the reward is the harbor itself.

- **The harbor win screen.** Win and the scene plays out: your newest boat at the pier, today's fleet on the horizon,
  and the animal your score brought swimming by. Then the results roll up like movie credits.
- **A different animal for every score**, with baby animals in the Bay (a scampering baby turtle, a Dumbo octopus)
  and deep-sea ones on the Open Sea (a narwhal, a glowing jellyfish, an anglerfish, a rainbow school of seahorses).
- **Weekly visitors** on their own day: a pufferfish that puffs up on Mondays, a sunbathing sunfish, a humpback
  waving its flippers, a leafy sea dragon shedding leaves, a whale shark, and a seal with his ball on Sundays.
- **Rare sightings** for special moments (an albatross, walruses, lobsters, a hermit crab) and **20 streak boats**,
  each earned in four looks (year two's come every 18 wins).
- **A cup for each game** at a full year, 365 wins: silver for the Bay, gold for the Open Sea, engraved with the day.
  That win screen is the big one: every rare animal, the cup bursting up out of the water, a biplane with a banner.
  At two years, 730 wins, the cup overflows with treasure.

## How it's built

React + TypeScript + Vite, deployed to GitHub Pages. No game engine and no image files for the art: every boat and
animal is an SVG component, and every motion is CSS (with SVG's own animation where Safari needs it).

- **Rules are separate from screens.** `src/rules/` is pure functions: the puzzle, the marks, scoring, streaks and
  what each win earns. Screens ask the rules; the rules never touch the page or the clock.
- **One table for the animals.** `src/rules/sightings.ts` lists which animal each score brings in each game, who
  visits on which day, and the share parrot. The win card, the harbor, the stats and Your fleet all read it, so
  changing an animal is a one-line edit.
- **The harbor scene** (`src/screens/harbor-scene/`): who is in the scene comes from the rules, where they go and how
  they swim comes from one layout table, for a phone frame and a wide (iPad and desktop) frame.
- **Saved data is checked.** `src/model/validate.ts` checks everything read back from storage, and old saves are
  moved forward (`src/data/migrate.ts`) with tests that compare the screens before and after.
- **A save code with no server.** A whole save packs into one line of letters to copy and paste back
  (`src/data/saveCode.ts`): one slot per day, each day's events riding in its slot so no date is written twice,
  numbers packed to the bit, and check letters that catch a mistyped code. A year of play is about 1,200
  characters. The layout, bit by bit: `docs/SAVE-CODE.md`.
- **Accessible by design.** Every screen works by keyboard and screen reader; the harbor tells its story in words
  for screen readers, pauses when no one can see it, and holds still for reduced motion.
- **Themes** live in one file (`src/theme.css`): day, dusk and a stormy night look.

## How it was made

Built with AI as a deliberate learning project: exploring how to work well with an AI collaborator on a real,
growing codebase. I set the direction, the design and the rules of the game, reviewed every change on real
devices, and directed the fixes; Claude wrote most of the code and drawings to that direction. The working notes
and plans are in `docs/` (start with `docs/WORKING-TOGETHER.md`).

It began as an entry for Reddit's Daily Games Hackathon (Devvit, Nov–Dec 2026), and grew into this web game.

## Running it

    npm install
    npm run dev          # play it locally
    npm run test         # unit tests (300+)
    npm run build        # what GitHub Pages runs

For testing on localhost there are address add-ons: fake a month of play (`?test&fresh&seed=30`), preview any
harbor scene (`?harbor=narwhal&game=sea&visitor=puffer`), and more. All of them are listed in `docs/TESTING.md`.
They only work on test hosts, never for players.

## Where things live

    src/
      app/            The app shell: navigation, the top bar, the welcome card
      rules/          The game's rules, as pure functions (with their tests)
      model/          The shapes of the data, and the checks for saved data
      data/           Saving and loading (localStorage), and moving old saves forward
      screens/        The game, the harbor log, Your fleet, the harbor scene, help
      game-pieces/    Pieces shared by several screens
      ui/             Small building blocks: dialogs, buttons, cards
      art/            Every drawing, as React components (boats, creatures, scenery)
      styles/         Base styles, the look, and all the animations
      dev/            Test-only helpers (the dev bar, the address add-ons)
      theme.css       Every color and font, for each look
    docs/             Plans, notes, the testing guide, mockups, and an archive of earlier notes
    tools/checks/     Browser checks (Playwright) and style checks, run before changes ship
    tools/one-off/    Scripts used once during refactors, kept for reference
    dev/              A page showing every plain HTML element in each look (/dev/kitchen-sink.html)
    assets/           Plain SVG versions of the drawings, with preview pages
    public/           The favicon and the share image

## License

See `License.md`.
