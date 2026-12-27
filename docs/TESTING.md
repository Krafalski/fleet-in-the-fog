# Testing with address add-ons

Add these to the end of the address.

**Where they work:**
- ★ **Works anywhere, your live site included** (karolinrafalski.com, a phone, an iPad): `?manual`, `?harbor-plays=`, `?answer=` and `?harbor=`.
  None of them saves anything (`?harbor-plays=` and `?answer=` show a "Testing · not saved" ribbon; `?harbor=` only
  draws), so all are safe on the real site. **`?manual` lists every test address as a link** (src/dev/manual.ts).
- **Everything else works only on your computer's dev server** (`npm run dev`: localhost or 127.0.0.1, plus any
  host in `TEST_HOSTS` in `src/dev/flags.ts`). On your live site or on Reddit they are quietly ignored, so players
  always get the real game. If an add-on "does nothing" on the live site, this is why.

The code for them is in `src/dev/devUrl.ts` and `src/dev/flags.ts`.

## The add-ons

| Add-on | Values | What it does |
|---|---|---|
| ★ `?manual` | none | **Works anywhere.** Every test address on one page, each a link that opens in a new tab. |
| ★ `?harbor-plays=loss` | `loss`, `walrus`, `albatross`, `lobster`, `no-match`; plus `&game=sea` and `&fleet=morning` or `noon` | **Works anywhere.** Today's live board, filled so one tap on Log guess brings the moment, with your real harbor: it plays in a copy of your save that's thrown away (drop the add-on to get your real game back, untouched). `loss`: the last row a miss. `walrus`: the last row the win. `albatross`: row 2 an albatross. `lobster`: row 1 an albatross. `no-match`: row 1 no match (the plane). Default: the Bay, and the noon fleet once it's open. Where the copy starts: `&start=real` (the default), `fresh` (empty, a brand-new player), `seed-30` (empty, the last 30 days solved in both games; any number), or `real+seed-10` (your save plus 10 days, where you hadn't played). It stays in the address, so every retest starts the same way. When today's fleet can't have an albatross (one ship fills more than half), a note says what to add, like `&fleet=morning&answer=YPRG`. Code: src/dev/harborPlays.ts. |
| ★ `?answer=YPRG` | 4 letters (Bay), 5 (Open Sea), or both: `YPRG,GGPYR` | **Works anywhere.** Pick today's fleet yourself, to try sightings on a real phone. Never saved. Letters: Y fisher, P junk, R mailboat, G schooner, B tug, C yacht. |
| ★ `?harbor-win=old` | none | **Works anywhere.** The old win screen (the win cards), kept for comparing. The harbor is the win screen now. |
| ★ `?harbor=whale,crab,canoe` | names, comma-separated, plus options | **Works anywhere.** The harbor scene preview (the new win screen, still being built): any cast, by name, in both frames. Never saved. Names and options: top of `src/screens/harbor-scene/previewUrl.ts`. Example: `?harbor=seal,albatross,gondola&look=storm`. |
| `?plane` | none | The "No match" plane flies on every no-match first guess, without using up its 3 flights. |
| `?flags=double` | none | Note flags on finished rows move with a double tap instead of a single one. |
| `?test` | none | Test game: burgundy board, every answer is all junks. Saved separately from real games. |
| `?fresh` | none | Wipe everything saved first (streaks, boats, repairs, games). Same as **Reset all**. |
| `?seed=30` | a positive whole number | Pretend you solved the last 30 days (1 = yesterday). The boats those days reached arrive right away (each dated the day it was reached); win today for today's. |
| `&skip=1,2` | positive whole numbers, separated by `,` | Use with `seed`: leave these days out, counted back from today (1 = yesterday, 2 = the day before). They don't have to be in a row: `&skip=3,10` leaves out two separate days. |
| `&mode=hard` | `easy`, `hard` or `all` (no value: `easy`) | Use with `seed`: which games to seed (`easy` = Bay, `hard` = Open Sea). `all` seeds both. |
| `?add-golden-spyglass=3` | a positive whole number | Add 3 golden (free) spyglasses. |
| `?add-repairs=2` | a positive whole number | Add 2 one-day streak repairs. |
| `?add-long-repairs=1` | a positive whole number | Add 1 three-day streak repair. |
| `?add-rare=all` | `all`, `one`, `some`, or names | Award rare sightings. `one` = a random one, `some` = a random 2 to 5, or names in sausage case, comma-separated: `albatross`, `nautilus`, `crab`, `hermit-crab`, `barnacle`, `starfish`, `sand-dollar`, `red-lobster`, `blue-lobster`, `walrus`, `pink-walrus`. Each call adds one more of each. Example: `?add-rare=red-lobster,walrus` |
| `?restart-today=easy` | `easy`, `hard` or `all` (no value: `all`) | Play today's game again from the start. `all` does both (same as **Reset today**). |

- The first add-on starts with `?`. Every one after it starts with `&`.

### Stacking add-ons

Add-ons stack: put as many as you like in one address. For example:

`localhost:5173/?test&fresh&seed=31&skip=4,5&mode=all`

1. `?test` uses the test game (all junks, test data only).
2. `&fresh` wipes the test data first.
3. `&seed=31&skip=4,5&mode=all` fakes wins in the Bay and on the Open Sea (`easy` and `hard`) for the last 31 days, except 4 and 5 days ago.

The result: winning today gives you a 4-day streak (3 seeded days plus today) with a 2-day gap behind it, so you get the repair offer. Using the repair joins everything up into a 30-day streak (mended days don't add to the count: 29 seeded days plus today) and earns the Houseboat.

- They run in this order: `fresh`, then `restart-today`, then `add-golden-spyglass`, then `add-repairs` / `add-long-repairs`, then `add-rare`, then `seed`. So `?fresh&seed=29` always starts clean.
- After they run, `fresh`, `restart-today`, `add-golden-spyglass`, `add-repairs`, `add-long-repairs`, `add-rare`, `seed`, `skip` and `mode` disappear from the address, so reloading the page doesn't seed again. `?test` stays.
- Any add-on at all (even just `?test`) prints today's answers in the browser console, like `Wednesday, November 18. Easy: R, G, B, P || Hard: B, R, R, P, P`. The letters are the colors: **Y**ellow, **P**urple, **R**ed, **G**reen, **B**lue, **C**oral. With `?test` it shows the test answer (all P).
- Seeding goes into whichever data you're using: test data with `?test`, real data without.
- Each seeded win takes a random number of guesses (1 up to the mode's limit), with no hints.
- The Dev bar at the top says what ran (for example "wiped, seeded 29 easy days") and has a link to switch between **Test** and **Real**.
- Today must not be finished yet. If it is, add `&restart-today=all` (or tap **Reset today** in the Dev bar).

## Copy-paste scenarios

Paste after `localhost:5173/` (use your own port), then win today's game.
In a test game, today's answer is all junks: tap the Purple junk 4 times (Bay) and Log guess.

| Paste this | Then win today, and you get |
|---|---|
| `?test&fresh` | First win: the Paper boat |
| `?test&fresh&seed=2` | 3-day streak: the Rowboat |
| `?test&fresh&seed=6` | 7-day streak: the Canoe |
| `?test&fresh&seed=29` | 30-day streak: the Houseboat (the smaller boats came on their own days) |
| `?test&fresh&seed=44` | 45 days in a row: the Catamaran, the last streak boat |
| `?test&fresh&seed=59` | Day 60, the last of the streak months: nothing new (repairs still on) |
| `?test&fresh&seed=60` | Day 61: repairs retire; each unused one becomes a golden Spyglass |
| `?test&fresh&seed=74` | 75 Bay wins: the Ferry, 30 wins after the Catamaran |
| `?test&fresh&seed=73` | 74 Bay wins: the Ferry is tomorrow (1 to go on its card) |
| `?test&fresh&seed=100&skip=30,31,32,33,34` | A 5-day break after the streak months: boats still come every 30 wins, no streak needed |
| `?test&fresh&seed=359` | 360 Bay wins, a full year: the Golden galleon (all 20 streak boats) |
| `?test&fresh&seed=389` | 390 Bay wins: the first gold look (the Paper boat) |
| `?test&fresh&seed=6&mode=all` | Both games 7 days: the Bay Canoe today, the Open Sea one tomorrow (a day behind) |
| `?test&fresh&seed=960&mode=all` | Win both today: the Fleet Admiral cup (every boat in all four looks) |
| `?test&fresh&seed=5&skip=1,2` | Missed 2 days: the repair offer (test games start with 2 one-day and 2 three-day repairs) |
| `?test&fresh&seed=15&skip=1,2,3,4,5,6,7,8,9,10` | Gap too big to repair: the streak starts over at 1 |
| `?fresh&seed=4` | Real data: 4 days played earns your first repair (the next on days 25 and 40; none after day 60) |
| `?fresh&seed=5&skip=1,2&add-repairs=2` | Real data: missed 2 days, with 2 one-day repairs to mend them |
| `?test&fresh&seed=20&mode=hard` | 20 days of Hard wins, to fill in the Hard sightings |
| `?test&restart-today=hard` | Keep everything, just play today's Hard again |
| `?test&fresh&add-golden-spyglass=1` | Hard: the first spyglass is golden (+0), the next costs +2 |

Other things to try:

- **Ghost ship:** lose a game (use up every guess without solving it).
- **Colors:** in Your fleet, double tap a boat to switch between its unlocked colors.
- **Back to real data:** remove `?test` from the address, or tap **Real** in the Dev bar.

## Notes

- Only days solved on their own day count for the streak. Opening an old day from the Harbor log won't add to it.
- `console-streak-testing.js` still works if you'd rather type commands in the browser console, but the add-ons above do the same things.
- The automated tests (`npm run test`) check seeding too, in `src/api.test.ts`.

## Keep trying, keyboard, ghosts (Nov 22)
| Try | What you should see |
|---|---|
| `?test&fresh`, lose the Bay (never use the Purple junk) | Keep trying: 10 more rows, a "Try 2" line, earlier rows greyer |
| `?fresh`, lose the Open Sea | The dark ghost ship on the results card and in your fleet |
| `?fresh`, lose the Bay | The light ghost ship |
| Laptop: type `y p r g` then Enter | Ships go in, the guess is logged |
| Laptop: type `y p r g`, press ← twice, type `b` | The marker sits on spot 3, the red mailboat becomes a blue tug, the marker moves to spot 4 |

## Two tracks: Bay and Open Sea boats (Nov 26)
| Try | What you should see |
|---|---|
| `?fresh&seed=29&mode=easy`, then win today's Bay | Bay boats up to the houseboat; no Open Sea looks yet |
| `?fresh&seed=29&mode=all`, win the Bay, then the Open Sea | Bay card: "1 of 15" (Bay and Open Sea looks the 30-day streak unlocked); Open Sea card: the Open Sea houseboat |
| Fleet → tap a boat | Four looks: Bay, Open Sea, Bay · gold, Open Sea · its gem. Earned ones can be picked; the rest say what they need |
| `?fresh&seed=399&mode=easy`, win the Bay | Gold looks up to the houseboat (390 wins), none after |

## Testing the win card with more than one boat (Nov 26)
Seeded days don't hand out boats by themselves: everything they unlock arrives together on your first real win, so one win can bring several boats. The card then says "1 of 2" (or more), flips by itself every ~3 seconds (3 times around), and stops as soon as you touch it.

| Try | Then | What you should see |
|---|---|---|
| `?fresh&seed=1` | Win today's Bay | 2 boats: paper boat + kayak ("1 of 2") |
| `?fresh&seed=2` | Win today's Bay | 3 boats: paper boat, kayak, rowboat |
| `?fresh&seed=29&mode=all` | Win today's Bay, then today's Open Sea | Bay card flips through 15 looks (Bay and Open Sea); Open Sea card: the Open Sea houseboat |

Local copy only (`localhost`): the add-ons don't work on the live site. The console prints today's answers whenever you use an add-on.

## Nautilus and compass (Nov 26)
| Try | What you should see |
|---|---|
| `?test&fresh`: win the Bay with `pppp` and the Open Sea with `ppppp` (both on the first guess) | "A nautilus!" on the Open Sea results card; a lit Nautilus card at the bottom of your fleet |
| Fleet → "How to build your fleet ⓘ", wait 5 seconds | "You found a compass!" at the bottom of the card; a lit Compass card in your fleet |

## Crab and hermit crab (Nov 26)
| Try | What you should see |
|---|---|
| `?test&fresh`: Bay `yyyy` then `pppp` (2 guesses), then Open Sea `ppppp` (1 guess) | "A crab!" on the Open Sea results card; a lit Crab card in your fleet |
| `?test&fresh`: Bay `pppp` in 1, Open Sea in 2 (the reverse) | No crab |
| `?test&fresh`: win the Bay with hints, Open Sea in fewer guesses but more hints | Still a crab only if the Bay took more *guesses* (hints don't count) |
| `?test&fresh`: lose the Bay (6 different wrong guesses), tap Keep trying, play `pppp` | "A hermit crab!" on the results card (with the ghost ship, since the day still counts as a loss); a lit Hermit crab card in your fleet |

## Barnacle, starfish, sand dollar, lobsters, walruses (Nov 26)
| Try | What you should see |
|---|---|
| `?test&fresh`: Bay, 5 different wrong guesses, then `pppp` on row 6 | "A walrus!" on the results card; a lit Walrus card in your fleet. Same in the Open Sea on its last row: "A pink walrus!" |
| `?test&fresh`: lose the Bay, tap Keep trying, lose all 10 new rows too | "A barnacle!" on the results card; a lit Barnacle card. Doing it again later: no second barnacle (one-time) |
| Win 5 Bay games from the Harbor log (first win on each day) | "A starfish!" on the fifth one's results card. Open Sea: "A sand dollar!" One-time each |
| First guess of a daily game is an albatross (every ship right, every spot wrong) | A red lobster note over the fog card (blue in the Open Sea), instead of the albatross note. Can't happen in the test game (all junks), so check the tests or a real day |
| Fleet, bottom cards | Walrus, Pink walrus, Red lobster, Blue lobster, Barnacle, Starfish, Sand dollar, greyed out with how to find each until sighted |

## Thursday night fixes (Nov 26)
| Try | What you should see |
|---|---|
| Fleet → How to build your fleet, on a short screen (iPad landscape) | The title and "Got it" stay in view; only the middle scrolls |
| Keep it open 10 seconds (fresh) | A compass appears by the title, glowing gold, and "You found a compass!" floats over the bottom and fades. Nothing moves. Open it again later: the compass is just there, no glow |
| Open How to play and read for 10 seconds (fresh) | A silver compass appears by the title, same way. Fleet bottom card: with both, the gold sits on top with the silver one shut behind it |
| Someone who qualifies for a look that was never handed out (like your kayak) | Opening the game hands it out; the fleet shows it earned |
| Fleet → paper boat, Open Sea look | "1 Open Sea win" (singular) |
| First guess is an albatross (Bay) | The red lobster note takes over the fog card, then drifts back into the fog after a few seconds. The board doesn't move. Same for plain albatrosses |
| ✕ on one of two corals in a row | Coral stays in play. ✕ on both: coral greys after about 1.2s |
| ✕ on a red, but ● or ○ on a red anywhere | Red never greys from flags |
| Tap the ✕ away | The ship comes back right away |
| Long-press a flag-greyed ship | It comes back (flags unchanged). Long-press again: grey |
| Long-press ships grey, then Replay | The tray is clean. Lookout ships (names struck through) stay out |
| Fleet → Show all → boats | "45 wins in one game (Bay or Open Sea) and a 30-day streak" on its own line, inside the card |
| Any game: tap Options | A panel slides up: Resume (big), then red choices. Tap outside or press Escape: it closes, nothing changes |
| Practice → Options → Give up | The fog lifts right away (no second box) |
| Daily on a small phone | Lookout, Spyglass and Options fit on one line |
| Place a ship on the row you're building (any mode) | That row's number becomes a little round ✕. Tap it: the row clears and the number comes back. Other rows keep their numbers |
| Any game, mid-play | Above the board: the legend in two short columns and SCORE on the right. Log a guess: +1. Lookout: +1. Paid Spyglass: +2. Free golden Spyglass: no change |
| Tap SCORE | A note: "1 guess + 1 Lookout = 2" (at 0: "0 guesses so far…"). Tap anywhere: it closes |
| Tray and How to play | Ships in color order: Blue, Coral, Green, Purple, Red, Yellow |

## Saturday batch (Nov 28)
| Try | What you should see |
|---|---|
| How to play (welcome card or the bottle) | Same card as How to build your fleet: opens at the top, title + compass spot, only the middle scrolls, buttons pinned, tap outside closes |
| Already found a compass, open its card | After about 0.75s the compass rolls in with a spin and a bounce, and the needle wobbles. Every time (testing switch) |
| Buttons everywhere | White, thin soft-blue edge, soft shadow; no thick bottom edge |
| Practice win | The creature for that score on the left of "Fleet found!" (no words) |
| Results card | More room between the Copy result key and the next-game button; "2 more days in a row" |
| Fleet → a boat → its looks | "0 of 120 Bay wins" / "30 days in a row (now 11)" on two lines, inside the card |

## Sunday batch (Nov 29, last before the freeze)
| Try | Expect |
|---|---|
| First guess with no matching ships (Bay, then Open Sea) | After half a second a biplane in one of the six ship colors (random each time) tows a "No match" banner across row 1, over the ships, off the right edge (about 4s). Taps still work under it |
| Second guess with no match, or reopening the page | No plane |
| A 4th no-match first guess on the same board | No plane: it flies the first 3 times on each board (daily Bay, daily Open Sea, and Practice in each style count separately) |
| Add `?plane` to the address (test places only) | The plane flies on every no-match first guess, and doesn't use up the 3 |
| Win a game | The winning row lights up and the board holds still about 2.5s, anchors showing; then the ships turn and sail home, then the results |
| Lose a game | Same 2.5s hold, then the ships sink into the fog |
| Tap anywhere (or press a key) during the hold or the sail | Jumps straight to the results |
| Legend, Bay | Anchor: Right ship, right spot / White anchor: Right ship, wrong spot / No anchor: not in the fleet, with Notes beside; score tile fully on screen at 390px |
| Legend, Open Sea | Same words; small anchors (white one outlined dark) and a dot: "Dot: not in the fleet" |
| How to play | Bay and Open Sea items show the same three lines as the legends |
| Fleet, very bottom: No match plane card | Gold "On" at first. Tap: plain white "Off", and the plane never flies. Tap again: gold "On", and it flies on every no-match first guess, even after the first 3 |
| Use up the 3 flights on all four boards without touching the card | The card shows "Off" by itself |

## Dark mode (dusk) — branch
| Try | Expect |
|---|---|
| Fleet, bottom: Harbor light card | Light / Dark / Auto; Auto is picked at first and says what it follows ("now: dusk" or "now: daytime") |
| Pick Dark | The page turns steel blue at once: water darker than the sky, white page text, the cards stay light. The lighthouse on the card lights up |
| Pick Light | Back to the daytime harbor, and it stays that way after a reload |
| Pick Auto, then switch the phone or computer to dark mode | The game follows it, without a reload |
| Dusk: play a game | Current row glows gold on dusky water; the fog card is the Log guess button's color; ships on the board have a thin light edge; the score tile matches the mode bar |
| Dusk: How to play, Notes, Options, the results, the end popup | Cards look the same as in daylight; every line is readable |
| Dusk: the Harbor log and the fleet | Headings and notes on the page are white; the ✕ close button still shows |


## Try a fleet of your choosing (works anywhere, even the live site on your phone)
| Address | What it does |
|---|---|
| `?answer=YPRG` | Today's Bay fleet is Yellow, Purple, Red, Green (4 letters = Bay) |
| `?answer=GGPYR` | Today's Open Sea fleet (5 letters) |
| `?answer=YPRG,GGPYR` | Both |

Letters: Y yellow fisher, P purple junk, R red mailboat, G green schooner, B blue tug, C coral yacht.
Nothing is ever kept: a "Testing · not saved" ribbon shows, the trial plays in its own save that is wiped on every load,
and your real games, streak and sightings stay exactly as they were. Take `?answer=` off the address to go back.
Example: `?answer=YPRG`, then guess P Y G R = every ship right, all in the wrong spots (albatross).

## Navigation cross-check (Dec 7)
- `tools/nav-compare.js`: runs every route on the navigation map (top bar, tabs, pop-ups, end of game, results,
  Harbor log, Your fleet, past days, coming back) in the Reddit version (/tmp/old/out) and the new one
  (/tmp/rb/out), and prints where each lands. `W=1280 node tools/nav-compare.js` for desktop.
- `tools/row-visible-check.js`: on a phone, after every guess (and after Keep trying), the row you play next must be
  fully visible above the tray.


## The harbor preview (`?harbor=`)

The new win screen's harbor scene, any cast, without playing. **Works anywhere** (the live site too) and never
saves. Shows the tall frame (phones, iPad upright) and the wide one (iPad sideways, desktop). Reload to replay the
motion from the start. The full list also sits at the top of `src/screens/harbor-scene/previewUrl.ts`.

**The list** (`?harbor=` then names, comma-separated, any order):

| Kind | Names |
|---|---|
| Today's animal (one at a time) | `whale`, `beluga`, `manta-ray` (or `manta`), `shark`, `octopus`, `sea-turtle` (or `turtle`), `seal`, `seahorse` |
| Moment awards | `albatross`, `nautilus`, `crab`, `hermit-crab`, `barnacle`, `red-lobster`, `blue-lobster`, `walrus`, `pink-walrus` |
| Starfish / sand dollar | `starfish` or `sand-dollar`: the day it comes (all five tumble across) |
| Dolphins | `dolphin` (streak dolphins; how many: `&dolphins=2`), `rescue-dolphin` (a streak repair today) |
| A boat at the pier | `paper`, `kayak`, `rowboat`, `canoe`, `raft`, `gondola`, `outrigger`, `houseboat`, `catamaran`, `ferry` ... `galleon` |
| A loss | `ghost` |

`?harbor-win` with `&cycle` or `&kitchen-sink` opens this preview page too (so `?harbor-win=&cycle=boats` and
`?harbor=&cycle=boats` are the same). The harbor is the real win screen now; `?harbor-win=old` brings back the old one.

**Options** (each its own `&name=value`):

| Option | What it does |
|---|---|
| `&boat=canoe` | The boat at the pier (`canoe:gold` for another look: `color`, `sea`, `gold`, `jewel`) |
| `&next=raft` | The gray boat in the fog (default: the one after the pier boat) |
| `&sail-in` | The pier boat sails in, as on the day it's won (reload to watch again). With `&cycle=boats`, every boat sails in; give it `&timer=7` so each finishes |
| `&count=3` | Times the animal has been sighted: that many come (seahorses: up to 4) |
| `&log=3` | Harbor log wins so far: that many pale starfish (sand dollars in the Open Sea) on the sand |
| `&shore=resident` | The starfish / sand dollar that stays on the sand once found |
| `&game=sea` | The Open Sea's harbor (its boat looks, 5 ships, the sand dollar) |
| `&fleet=5` or `&fleet=YPRGB` | How many ships on the horizon, or which (Y fisher, P junk, R mailboat, G schooner, B tug, C yacht) |
| `&look=storm` | `light`, `dusk` or `storm` (default: your own setting) |
| `&frame=wide` | Just one frame: `tall` or `wide` |
| `&cycle=boats` | Steps through every boat at the pier, one after another (this game's looks; `&game=sea` for the Open Sea's) |
| `&cycle=animals` | Steps through this game's animals, score 1 up to the one past the last row (add `&game=sea` for the Open Sea's), then the dolphins and the rescue dolphin |
| `&cycle=visitors` | Steps through every weekday visitor (seal, sea dragon, sunfish, whale shark, humpback) |
| `&visitor=sunfish` | The day's visitor, swimming the other way: `seal`, `seadragon`, `sunfish`, `whaleshark`, `humpback`, or `day` for today's |
| `&orca=beat` | The orca, taking turns with the day's animal (`beat` or `tie`, for her tap note). Training works it out for real later |
| `&diver` | The diver peeking from her rock by the lighthouse (after the day's Open Sea); tap her for the way into Training |
| `&parrot` | The share parrot on the grass by the lighthouse (as after Copy result) |

Every option and its values are also listed on the preview page itself, under the wide frame (**Options**).
| `&timer=3` | Seconds on each step of a cycle (default 10) |
| `&kitchen-sink` | Every rare sighting at once: all the moment awards, and the starfish (or sand dollar) parade |

**Examples**

| Address | What you see |
|---|---|
| `?harbor=seahorse,canoe&count=4` | A school of four seahorses; the Canoe at the pier |
| `?harbor=seal,crab,houseboat&sail-in&look=dusk` | The seal and his ball, the crab on his rock; the Houseboat sailing in at dusk |
| `?harbor=beluga,albatross,walrus,red-lobster,starfish,dolphin&dolphins=3` | A busy day |
| `?harbor=rescue-dolphin,raft` | The rescue dolphin leaving its life ring on the Raft |
| `?harbor=&log=3&game=sea` | Three pale sand dollars: working toward the Open Sea's |
| `?harbor=ghost&look=storm` | A loss: the ghost ship haunting the harbor |
| `?harbor-win=&cycle=boats&timer=3` | Every boat at the pier, 3 seconds each (the step's name shows above) |
| `?harbor-win=&cycle=animals` | Every animal, 10 seconds each (the whale's show replays each time) |
| `?harbor=jellyfish&game=sea&visitor=sunfish&parrot` | The Open Sea jellyfish, the sunfish passing below it the other way, and the parrot |
| `?harbor-win=&cycle=visitors&game=sea` | Every weekday visitor in the Open Sea, 10 seconds each |
| `?harbor-win=&kitchen-sink` | Every rare sighting at once |
| `?harbor=seal&kitchen-sink&cycle=boats&look=dusk` | They combine: every boat in turn, with the seal and every rare sighting, at dusk |

**Try the win screen on your phone or iPad** (any address, the live site too, nothing saved):

1. Open the game with `?answer=YPRG` on the end (Y P R G = today's Bay fleet, your pick).
2. Play the Bay and guess Y P R G: you win on the first guess.
3. The harbor plays; after 4 seconds the results roll up. Swipe them down, or tap the handle, to see the harbor;
   scroll up for the top bar. Your real games, streak and sightings stay exactly as they were.

To see a different animal, win in more guesses (the score picks the animal: 1 whale, 2 beluga, 3 manta, 4 shark,
5 octopus, 6 turtle, 7 seal, 8 or more seahorse). For any scene without playing, use `?harbor=` above.

**Who decides what (for a real game):** the rules in `src/rules/harbor.ts` (the cast: which boat, which animal and
how many, the awards, the dolphins, the starfish). Where everything goes: `src/screens/harbor-scene/layout.ts`
(one row per thing). How it moves: the harbor section at the end of `src/styles/animations.css`. The plan and every
decision: `docs/HARBOR-PLAN.md`.

## Two boards a day (the noon fleet)

On the web there's a second fleet of each game every day at noon (New York time): the **Morning fleet / Noon fleet**
switch sits under Bay / Open Sea, and the Harbor log has a **Noon fleet** row under each day. Before noon, today's
noon fleet says "at 12" and can't be opened yet; past days' noon fleets are always open. Winning either fleet keeps
the streak; winning both counts one day for the boats. To turn the noon fleets off (Reddit): `NOON_BOARDS = false` in
`src/data/config.ts`.

## Privacy check
`python3 tools/checks/privacy-check.py` fails if a personal name or a family mention shows up in the code or the docs
(the repo is public). Run it before every zip.

## Comment check
`python3 tools/checks/comment-check.py` fails if a code comment reads like a diary (a date, or who said or tested what).

For a full review from a new chat, see `docs/REVIEW-CHECKLIST.md`.
