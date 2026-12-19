# Two boards a day (web only): the plan (Dec 19)

Why: Karo's mom wishes there were more than one game a day, and Practice isn't as engaging. So the web version gets a
second daily board at noon. Reddit stays at one a day. **Built Dec 19.**

## Decided (Karo, Dec 19)

- **Web only, behind a switch.** One true/false setting turns the noon boards on (web) or off (Reddit).
- **Four boards a day:** Bay and Open Sea at midnight, Bay and Open Sea again at noon. Noon is in the same clock the
  day already uses.
- **The streak counts days.** Win either board and the day is yours; winning both changes nothing. Miss the midnight
  board, and the noon one can still save the day.
- **The boat ladder counts days won, not boards won**, so the pacing tuned in REWARDS-PLAN.md stays the same.
- **Animals and moment awards come per game:** the noon board brings its own animal, its own albatross chances,
  its own harbor scene.
- **The Harbor log lists both boards** for each day (14 entries a week instead of 7, scrolling).

## How the boards are made

Each board comes from a seed of the date and the game (rules/game.ts: puzzleForDate). The noon board is the same
recipe with its own seed. Karo's idea: use the date 10 or 20 years back ("today's game from 10 years ago"). That
works, since the game started in 2026, so those days are never played otherwise. A seed with "noon" in it does the
same with no date arithmetic. Pick one when building.

## What it touches (medium-sized, its own branch, after the harbor)

How games are saved and named (each game is "this day, this mode" now), the streak and ladder rules (days, not
boards), sightings (one per game, already keyed by game), the Harbor log, the results screen and the harbor (Bay and
Open Sea tabs, plus noon), and tests like the boat ladder's.

## How it's built (Dec 19)

- The noon boards are daily modes of their own: `'easy-noon'` and `'hard-noon'` (model/ids.ts). Same rules as the
  Bay and the Open Sea (MODES), their own fleet (the seed has the mode in it), saved as `2026-12-19:easy-noon`.
- The switch: `NOON_BOARDS` in data/config.ts (true on the web; set it false for Reddit).
- Helpers in rules/game.ts: `baseOf` (the game a board belongs to), `isNoon`, `otherGameOf` (the same board time in
  the other game), `atNoon`, `DAILY_LIST`, `noonOpen` (today's noon board opens at noon, game clock).
- Rules: the streak and the boat ladder count days (rules/progress.ts: winsOf, ladderOf); averages fold both boards
  together; the crab and the nautilus compare the same board time; the starfish counts either board's Harbor log
  wins. Tested: rules/noon.test.ts.
- Screens: a Morning fleet / Noon fleet switch under Bay / Open Sea (BoardSwitch.tsx; the noon one waits until
  noon); the Harbor log has a Noon fleet row under each day; the game heading says "Today's noon fleet". Each board
  gets its own harbor and its own animal.
