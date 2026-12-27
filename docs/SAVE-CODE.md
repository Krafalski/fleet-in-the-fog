# The save code

A player's whole record packed into one line of letters, to copy into a note and paste back later. It is a backup
that needs no server. Code: `src/data/saveCode.ts` (the layout) and `src/data/saveCodeBits.ts` (the bit writer and
reader, and the letters). Tests: `src/data/saveCode.test.ts`.

Sizes, measured: the real test save (59 results) is 160 characters; a made-up year of play (651 results, every boat
and look, about 50 sightings) is about 1,200. Every save tested comes back exactly the same.

## Layout

The code is `FOG1`, then the packed bits written as letters, then two check letters.

The bits, in order:

| Part | Written as |
| --- | --- |
| First day | Days since 2026-01-01, signed |
| Number of days | Count |
| Each day, first to last | Bay result?, then the result; Open Sea result?, then the result; anything else?, then how many events less one, then each event |
| Sails | For each boat in the list: set?, then its look (3 bits) |
| Test extras | Repairs (ones, threes) and spyglasses added by hand: three counts |
| Settings | Included?, then look (2 bits), descriptions (2 bits), carry, notes tip, wins seen (count) |
| Last week's games | How many, then each game's rows (below) |

A day's position is its date, so no date is written twice: events carry only what they are.

**A result.** Won (1 bit), guesses (4 bits: 1 to 15, or 0 followed by a count for more), more? (1 bit). Most
results stop there: 6 bits. "More" adds rounds, hints, the day it was played relative to its puzzle day (a late
play), and spyglasses and their points if present.

**Events** (3-bit kind, then):

| Kind | Carries |
| --- | --- |
| 0 Boat | Which boat (5 bits) |
| 1 Look | Which boat (5 bits), which look (2 bits), the game that earned it |
| 2 Sighting | Which kind (5 bits), the game it came from |
| 3 Repair | No-date flag, cost (ones, threes), the days it mended, each relative to the event's day |
| 4 Golden Spyglass | The game it was used in |
| 5 Compass | Gold or silver (1 bit) |
| 6 Cup | Track (1 bit), year less one (count), the game that won it |
| 7 Fleet Admiral | Nothing more |

**A game's rows** (the daily games from the last 7 days, `recentGames`): its day relative to the first day
(signed), mode (1 bit), status (2 bits), revealed (1 bit), the rows (each ship 3 bits), hints used, the ships ruled
out, rounds, earlier guesses, spyglasses and their points, locked spots, and where each Keep trying began. The marks
aren't stored: they're scored again from the day's answer. Notes and long-press marks start fresh. A typical row
is about 2 to 3 letters.

**A game reference** is relative to the event's day: present? (1 bit), then the day difference (signed, usually 0)
and the mode (1 bit).

## Encoding

- **Count** is Elias gamma coding of n + 1: as many zeros as the binary has digits less one, then the binary.
  0 takes 1 bit, 1 and 2 take 3, 3 to 6 take 5. **Signed** maps 0, -1, 1, -2, 2... to 0, 1, 2, 3, 4... (zigzag)
  and then counts.
- **Letters** are URL-safe Base64 without padding (A-Z, a-z, 0-9, `-`, `_`): 6 bits a letter, nothing that needs
  escaping. Spaces and line breaks are ignored when reading, so a code wrapped by a note app still works.
- **Check letters** are the low 12 bits of a hash of the body. A code cut short or with a changed letter almost
  never matches (about 1 in 4,096), and is refused with a plain message instead of loading wrong data.

## Rules for changing it

- The lists in `saveCode.ts` (boats, looks, sightings, settings values) give each kind its number. Only add to their
  ends: a code stores numbers, so a reordered list reads old codes wrong.
- A change that can't be made by adding needs a new prefix (`FOG2`), with `FOG1` codes still read.
- Anything a record holds that the code can't (a kind not in its lists) is returned in `skipped`, never dropped
  quietly.
- Every change keeps the round-trip tests passing: pack, unpack, and the record comes back the same.

## What it leaves out

Per-device helpers (the harbor's teaching rings, which plane boards have flown, the share key) start fresh after a
restore. Rows are kept only for the last 7 days, so older restored days keep their results but can't be reviewed
with the pilot. Opening one gives a Replay: a fresh board, just for fun, while the first game still counts.

## Where it shows

Only where the save layer offers save codes: the web version does, and the Reddit version (saved on Reddit's
servers) doesn't, so the section never shows there. The screen asks the save layer, not which platform it's on.
