# Fleet in the Fog

A daily puzzle for Reddit, built for the Reddit Daily Games Hackathon (Devvit, Nov–Dec 2026).
Wordle, but with ships: Mastermind at sea.

**The story:** a fleet is crossing the infamous Foggy Harbor. Help them through safely: name each
ship and its place in the fleet. Every day brings a new fleet, in two games:

- **Bay** (easy): 4 ships, 6 guesses. An anchor under each ship tells you about that ship.
- **Open Sea** (hard): 5 ships, 10 guesses. The same marks, but only as totals at the end of the row.
- **Practice**: a new random fleet every game, in either style. Never recorded.

Six kinds of ship, and ships can repeat (even all of one kind). Score = guesses + hints; lower is better.

## Two versions, one game

- **Web version** (this folder): React + Vite + TypeScript, saves in the browser (localStorage).
  This is where game changes are made and tested first.
- **Reddit version** (the Devvit project): the same game files, copied into `src/client/fleet/`, plus a
  Reddit wrapper (splash screen, `game.html`, the server, Redis saves) that lives outside that folder.
- The one exception is **api.ts**. On Reddit the game uses `reddit-api.ts`, a hand-made copy of api.ts
  that saves through the server. **Any change to api.ts has to be carried into reddit-api.ts by hand.**
  Every change note says whether api.ts changed.
- The Reddit wrapper relies on these names in the game: the `IntroModal` component, its `.intro__play`
  and `.intro__date` classes, `dateKeyFor` and `THEME`. Don't rename them without telling the Devvit side.

## How it's organized

    src/
      App.tsx               Navigation: which screen shows (game, harbor log, fleet), which day and game.
      main.tsx              Where the app starts. Sets the theme from THEME in config.ts.
      config.ts             Switches: TEST_HOSTS, THEME, NEW_GAME_TIME / NEW_GAME_ZONE, MAX_REPEATS, test add-ons.
      devUrl.ts             The address add-ons for testing (?test, ?fresh, ?seed=N, ?plane…). See TESTING.md.
      api.ts                The only file that loads, saves and scores. Local version (localStorage).
      prefs.ts              Small per-browser preferences.
      screens/
        GameScreen.tsx      The main screen: board, legend, score, Options, end of game.
        HarborLog.tsx       Past games, a week at a time. Tap a day to play it.
        Fleet.tsx           Your fleet: averages, animal sightings, streak boats, Ship's stores,
                            rare sightings, compasses, the plane card.
      components/
        TopBar.tsx          Title, harbor log, How to play and lighthouse buttons.
        IntroModal.tsx      The welcome card and How to play.
        RulesCard.tsx       The shared card behind How to play and How to build your fleet.
        LegendKeys.tsx      The words for the marks, written once for the game and How to play.
        FogCard.tsx         The fleet in the fog, and the clouds that lift.
        Board.tsx           The guess rows, the marks, the end-of-game hold, the banner plane trigger.
        BannerPlane.tsx     The biplane that tows "No match" across row 1.
        WaveSlot.tsx        One spot in a row.
        ShipPicker.tsx      The six ships to choose from (long press greys one out).
        NoteFlag.tsx        The player's own note flags.
        DayPanel.tsx        After a game: the day's numbers, what was earned, where to go next.
        RepairCard.tsx      Streak repairs in hand, and the offer to mend a streak.
        DevBar.tsx          Reset today / Reset all, only on test hosts.
      game/
        game.ts             The rules: modes, the daily puzzle, marks, hints, Spyglass, scoring.
        reducer.ts          Everything the player can do on the board. Never knows the answer.
        badges.ts           The streak boats and what earns each one.
        repairs.ts          When streak repairs arrive.
        share.ts            The spoiler-free share text.
        dates.ts            Date helpers.
        *.test.ts           Tests (plus src/api.test.ts for saves).
      Boat.tsx, Creature.tsx, Scenery.tsx, Icon.tsx, Compass.tsx, Spyglass.tsx, Trophy.tsx
                            All the drawings, as React components. Everything faces right.
      theme.css             Every font and color as a CSS variable (themes go here).
      app.css               Layout and component styles.
    assets/                 Plain SVG versions of the drawings, with preview pages.
    TESTING.md              What to try and what should happen, plus the address add-ons.
    NEXT-UPDATES.md         What's built, the code freeze, and the after-launch list.

## How the pieces talk

    player taps  ->  dispatch(action)  ->  reducer  ->  new state  ->  screen redraws
    Log guess    ->  api.submitGuess()  ->  marks   ->  dispatch(GUESS_SCORED)
    game ends    ->  board holds 2.5 s, ships sail home or sink  ->  api.recordResult()
                 ->  streak, boats, sightings  ->  results (DayPanel)

Ships are numbers 0-5 in the logic (0 fisher, 1 junk, 2 mailboat, 3 schooner, 4 tug, 5 yacht).
On screen they always show in color order: Blue tug, Coral yacht, Green schooner, Purple junk,
Red mailboat, Yellow fisher (`SHIP_DISPLAY_ORDER` in Boat.tsx). Keyboard: B C G P R Y.

## Rules baked in

- **Modes** (MODES in game/game.ts): Bay 4 spots / 6 guesses, marks under each ship. Open Sea 5 spots /
  10 guesses, totals at the end of the row. All six ships in both. Practice can use either style.
- **Marks:** right ship, right spot (anchor); right ship, wrong spot (white anchor with a dark outline);
  not in the fleet (no anchor in the Bay, a dot on the Open Sea).
- **Score** = guesses + hints. Lookout +1, Spyglass +2 (Open Sea only), golden Spyglass free.
  Golden Spyglasses come with each new streak boat (GOLDEN_PER_BOAT).
- **Lookout hint rule** (nextHint in game/game.ts, askHint in api.ts): it names the lowest-numbered ship
  that isn't in the fleet and that the Lookout hasn't already named. So it's always true, and it's the
  same for every player on the same puzzle (scores stay fair to compare). It ignores the player's own
  greying (long press) and flags: it may name a ship the player already greyed out, and it never names
  a ship that's really in the fleet, even one greyed by mistake. Each Lookout adds 1 either way.
- **Keep trying:** after a loss, adds 10 more rows (KEEP_TRYING_ROWS in reducer.ts). Only the first
  result counts. A win after Keep trying brings a hermit crab.
- **Replay** (Options): clears the board on the same puzzle; guesses already made still count, and only
  the first finished game is recorded. Options also has New game (Practice) and Give up.
- **New puzzle** at NEW_GAME_TIME in NEW_GAME_ZONE (config.ts), midnight UTC.
- **Past games** (harbor log) start at LAUNCH_DATE in game/game.ts.
- **Streak:** days you solved either puzzle on its own day. Repairs (game/repairs.ts) mend missed days.

## What players can earn

- **Animal sightings** (CREATURE_LADDER in Creature.tsx): every win brings an animal for its score,
  from whale (1) to seal (8 or more).
- **Streak boats** (game/badges.ts): 20 boats, each in a Bay look and an Open Sea look, then gold and jewel
  looks. A look needs that many wins in its game and a streak that long. All of them earn the Trophy.
- **Ship's stores:** streak repairs and golden Spyglasses (gold when you have some).
- **Rare sightings:** albatross, nautilus, crab, hermit crab, lobsters, walruses, barnacle, starfish,
  sand dollar. Compasses are found by reading the rules.
- **Moments vs milestones:** single-game awards (moments) start fresh with each update; milestones count past play.

## The No match plane

When a first guess finds no ships, a biplane (in a random ship color) tows a "No match" banner across row 1.
It flies the first 3 times on each board (daily Bay, daily Open Sea, and Practice in each style), then stops.
The plane card at the bottom of the fleet switches it on (always) or off (never). Saved in api.ts.

## Getting it running

    npm install
    npm run dev          # play it
    npm run test         # run the tests

Fonts (Fraunces and Inter) load from Google Fonts: index.html's `<head>` needs
`<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">`. For testing add-ons (`?test`, `?fresh`,
`?seed=N`, `?plane`…), see **TESTING.md**. They only work on test hosts (localhost), never for players.

## Known limits

- The daily puzzle is worked out in the browser (puzzleForDate), so a determined player could find the
  answer in the code. The fix (the server keeps the answer) is on the after-launch list.
- Dark mode (a muted steel blue "dusk" look, with a Light / Dark / Auto setting) is designed and on the
  after-launch list in NEXT-UPDATES.md.
