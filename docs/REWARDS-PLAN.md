# Rewards rethink: the plan (Dec 18)

The boat rules decided on Dec 17 (docs/LATER.md, "Rewards rethink") were never built. The game still runs the old
rules, so the fleet cards are right for today's code but not for what we want. This is the plan to change them.
the designer answered the questions on Dec 18 (below). **Built Dec 19 on the `rewards` branch** (see "Status" at the end).

## What's wrong with the old rules

- Every boat after the first month needs its wins **and** a 30-day streak (`rules/badges.ts`: `STREAK_CAP`).
  After a broken streak, wins keep counting while the 30 days rebuild, so boats bunch up: boat B on day 30 of the
  new streak, boat C the next day.
- The two games share one ladder (the Bay look and the Open Sea look of a boat need the same number of wins).
- Repairs keep coming every 30 days forever (days 4, 25, 52, then 75, 105, …).
- The cards say things like "360 wins in one game and 30 days in a row".

## The new rules (decided Dec 17)

- **About one reward a month, and never more than 30 days to rebuild.**
- **The first 2 months are streak months.** Boats come from the streak, as now: Paper boat (first win), Kayak 2,
  Rowboat 3, Canoe 7, Raft 10, Gondola 14, Outrigger 21, Houseboat 30.
- **Bay and Open Sea run on their own schedules**, so people can take or leave the color variety:
  - Bay: the Houseboat on day 30, the next boat on day 45, then one every 30 days.
  - Open Sea: one day behind the Bay after the Paper boat (see answer 2), then one every 30 days.
  - Playing both, a boat (and its 2 golden spyglasses) comes about every 2 weeks.
- **After month 2: no streak needed.** The next boat in a game is **30 wins after your last boat in that game**,
  so boats never bunch.
- **Repairs only in the first 2 months:** on days 4, 25 and 40, each mending 1 day. When month 2 ends, each leftover
  repair becomes 1 golden spyglass (Dec 19: all of them, no cap), and repairs retire.
- **After month 2 the streak is for bragging rights.** Your best streak shows on both versions. The leaderboard line
  ("4 people tied for a 32-day streak") needs shared data, so it's Reddit only; the web version leaves that space
  blank. Not part of this branch.

## the designer's answers (Dec 18)

1. **"Month 2 ends" = 60 days played.** The first 60 days use traditional gamification (streak boats, repairs).
2. **Open Sea runs one day behind the Bay** after the Paper boat: each Open Sea boat needs 1 more day than its Bay
   twin (Kayak 3, Rowboat 4, Canoe 8, …), so two boats never land on the same day.
3. **Only daily wins count** toward boats (wins on the day itself), not Harbor log wins. Archive play has its own
   rewards (fixing your score, the starfish and sand dollar), and counting it would let a player binge a boat in
   one sitting, the very bunching this fixes. Boats stay the reward for showing up each day.
4. **Year 2 colors (gold, jewel): yes, the same pattern:** more steps on the same
   chain, 30 daily wins each, after the last year-1 boat in that game.
5. **Existing boats stay**, and the next boat counts from the newest one in that game.
6. **Test games keep giving boats**, as long as there's a way to test expected play: seeds that land a player just
   before each change (day 59 to 61 of play, a boat due tomorrow in each game, a broken streak after month 2) go in
   TESTING.md, and the year-long rules test runs the same cases.

## How to build it (its own branch)

On a new `rewards` branch, started from `css-refactor` (main will get the CSS work anyway, and this keeps the two
from fighting). Small steps, each with its checks:

1. **Rules first, as plain functions with tests** (`rules/badges.ts`, `rules/repairs.ts`): the next boat for each
   game, the first-2-months switch, repairs on days 4, 25 and 40, the trade for spyglasses. A day-by-day test plays a
   whole year (with and without broken streaks, Bay only, both games) and checks that no two boats in one game land
   less than 30 days apart after month 2 (the old flaw as a test that must pass).
2. **Wire them in** where boats are worked out (`rules/progress.ts`: `awardsDue`, the "to go" numbers). Saved facts
   don't change shape: an earned look stays a fact written once, so old saves keep working.
3. **Repairs retire:** the offer stops after month 2, leftovers become spyglasses (once, written as a fact).
4. **Words on screen:** each boat's "how" line, the fleet's "to go" lines, the welcome card's next boat, the results
   card, and the Golden galleon card you spotted. Positive wording, short.
5. **Best streak** on the fleet screen.
6. **Docs:** TESTING.md's seed table (the `?seed=` numbers will mean new boats), DATA-MODEL.md, AGENTS.md.
7. **Checks:** the unit tests, func-check, the fleet pictures with seeds, and a run-through with family testers.

The Reddit version stays frozen; this goes there later with the rest of the web work.

## Status (Dec 19)

Built on the `rewards` branch (from `css-refactor`), all checks passing:
1. **Rules** (`rules/badges.ts`): the ladder: `stepNeeds`, `stepToGo`, `stepsDue`, `stepHow`; the streak boats go up to
   the Catamaran (45), then every look is 30 daily wins after the newest one in its game. Tests play a year and more
   day by day, with breaks, and check that boats never bunch after the streak months.
2. **Wired in** (`rules/progress.ts`): `ladderOf` and `awardsDue`, which catches up day by day so each look is dated
   the day it was reached (seeded test days included). Old saves keep everything; the old rules are frozen in
   `data/legacy` for the comparison tests.
3. **Repairs**: days 4, 25 and 40, one day each; after 60 days played they retire and unused ones become golden
   Spyglasses (every one, the designer Dec 19). The repair card leaves Ship's stores then.
4. **Words**: each boat's "how" line ("7 days in a row", "30 wins after the last boat"), the look progress lines,
   "Next up" on the results card, and How to build your fleet.
5. **Best streak** next to Days at sea (when it's longer than the current one).
6. **Docs**: TESTING.md scenarios, DATA-MODEL.md.

Noticed while building:
- The Golden galleon breaks the 30-win rhythm on purpose (Dec 19): a full year, Bay win 360 (Open Sea 361) for
  an every-day player, and at least 15 wins after the Liner for anyone else. Year 2 follows 30 wins on.
- One win now brings at most one look, so the results card's flip-through for several boats can't be reached (boats
  from a repair are listed on the repair card). the designer: keep it, in case the rules change again (Dec 19).
- Seeding (`?seed=`) still works: the boats arrive on their own seeded days, so the win card shows only today's.
