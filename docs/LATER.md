# Later: agreed, not now

Things we decided to do, but not yet. Newest first. Take items off when they're done.

## First, before anything new (Dec 24)
- **A code review of everything since the last one (the Dec 24 morning review).** Covers: the year's cups and the
  year-win scene (rules/cups.ts, YearWin.tsx, YearCups.tsx), the 18-win year-two pace, the noon fleet's 24 hours,
  the practice picker and its sizes, practice's ladders and sea urchins, the crossover colors (art/practiceColors.ts,
  the color swap in Creature.tsx), the barnacle's new rule, the nautilus trailing the visitor (layout.ts:
  nautilusPlace), the sea dragon's glide. Look for tidiness, repeated code, docs that no longer match, and type
  safety the local checks can't see (GitHub's build caught two on Dec 24).

## Small fixes, after the code review (Dec 24)
- **(Replaced Dec 25 by the third urchin above: the loss card shows it in color.)** Was: **A loss's animal card shows a greyed sea urchin, not the greyed animal for the score** (today: a baby turtle,
  "No sighting"). The urchin is practice's unusual visitor; greyed, its color doesn't matter. ResultsPanel's
  `creature` on a loss (EarnedCards, won=false).
- **Urchins, step 1 built Dec 25:** the clamshell hat and its move for all three (art/Urchins.tsx), the buttercup urchin
  as a creature with his Rare sightings card (grey until step 2 saves him), practice's two as one card (the pair once
  both are found). Step 2 built Dec 25: every daily loss saves him once a game (the first try, whatever happens after),
  and the loss card shows him in color. Step 3 built Dec 25: after a Keep trying win he sits on the sand at the right
  (layout.ts: AWARDS), hat moving, with the ghost ship and the hermit crab; the designer to check the spot.
- **A third urchin, for losses** (Dec 25): any daily loss brings a sea urchin, to keep you company, whatever happens
  after (Keep trying and win: the ghost ship, the hermit crab and the urchin in the harbor; Keep trying and lose: the
  barnacle the first time, and the urchin; or just Reveal). One color, the same in both games (a Bay loss is rare).
  - The loss card shows it in color ("A sea urchin came by to keep you company"), beside the ghost ship, instead of the
    grey "No sighting". (This replaces the greyed-urchin small fix below.)
  - It's its own Rare sighting in Your fleet, logged like the others (when you saw it, how many times): Your fleet is
    the logbook of everything you've seen. The two practice urchins stay practice's own.
  - Its color: a third, clearly not lavender or coral and not grey (grey means "not yet"). Mock up a few beside the
    other two. Name to settle with the color (suggested: the fog urchin).
    Mocked Dec 25: sea-glass teal, midnight indigo, buttercup. Decided: buttercup (Dec 25).
  - Mock up the loss card and its spot in the harbor first (keep the harbor calm). Your fleet is where its full shell
    move can be seen (tap its card).
- **The urchin's shell should move more** (Dec 25): sillier and more dramatic, like the real urchins in her video
  that carry shells as hats. Suggested: the shell rocks and hops, slides off to one side and gets nudged back on, now
  and then. Mock the motion first (that description is right; no video needed).
  Mocked Dec 25 (docs/mockups/urchin-mockups.html): the designer loves it. The shell becomes a little clamshell (wider,
  flatter, scalloped, on a small hinge), in the same place, scallops up (Dec 25). Practice's two, once both are found: one drawing of the pair
  swapping hats (like the compasses, so they can't drift apart).
- **(Fixed Dec 25: mirrored, he walks face first.)** **The hermit crab walks backwards in the harbor** (shell first, face trailing): keep his animation, just turn him
  around (mirror the drawing, layout.ts AWARDS.hermit `facing`, or flip his swim) so he walks face first.
- **(Fixed Dec 25: the crab and nautilus pair morning with morning, noon with noon, in the harbor and in the crab's
  award; the noon boards can get a crab now. Checked Dec 26: no redraw problem. Going back to the first game, its
  harbor loads fresh and shows the nautilus; the app check covers it now, W7 to W9.)** **Bug: a nautilus after morning Bay + noon Open Sea** (the designer played those two on Dec 24 and got one). The nautilus
  should only pair morning with morning and noon with noon. Where to look: the award itself uses otherGameOf (which
  does pair them right), so suspect rules/harbor.ts `ours`: the crab and nautilus show in every harbor of that puzzle
  day (`BOTH_GAMES`, matched by day only), so a nautilus from another pair the same day would show here. Pair by
  board too (morning with morning, noon with noon). Also check the crab in data/api.ts recordResult: it reads
  `${day}:easy` and `${day}:hard` directly, so the noon boards never get a crab (or compare with the morning ones).
  Dec 24, later: the Open Sea morning harbor showed no nautilus that day. the designer is fine with it showing in all 4 of the
  day's harbors or just the 2 of its pair, but it must be consistent; suggested: just the 2 boards of the pair that
  earned it. Check first: with a visitor, the nautilus now trails it in from the right (layout.ts: nautilusPlace),
  so early in the win screen it may simply not have swum in yet. Test with ?harbor-plays (morning and noon).
  the designer's other suspect: no redraw. The crab and nautilus are earned by the second game of a pair, after the first
  game's harbor was already drawn; that harbor may never pick them up (useHarborCast loads its facts again only when
  the mode, the day or the saved result changes; data/harborSheet.ts rolls the results up once per game). Check that
  going back to the first game's results shows the new crab or nautilus, and decide whether it should swim in then.
- **(Fixed Dec 25: the harbor stops where the folded sheet begins and the sand carries on under it, on every size.)**
  **On an iPad mini, the results' pull-up bar covers the sand dollar and starfish a bit** (a tester's, Dec 24).
  Check the sand row against the folded sheet's peek at iPad mini sizes (744 x 1133, both ways round), and lift the
  sand dwellers or slim the peek there.
- **The barnacle still shows in the designer's harbor after the fix** (Dec 24, iPad, after refreshing). Likely not a new bug:
  she earned it earlier that day under the short-lived "first loss" rule, and saved sightings are kept for good
  (record.ts writes them once). Check that a fresh save doesn't get one for a first loss (?harbor-plays=loss&start=
  fresh), and decide whether to take back barnacles earned that day. The rule, as it is now (and as the designer describes
  it): lose, tap Keep trying, and lose that too (winning it brings the hermit crab instead).
- **Don't let people miss the nautilus** (Dec 24). Decided: he's in view from the start, halfway across, drifting
  just above the sand (below the day's animal and the visitor, so he meets neither), and loops. Idea, mockup first:
  a flagpole on the grass by the lighthouse (clear of the share parrot's perch: layout.ts PARROT) with a small flag
  rippling, pointing out a rare sighting. Suggested: the flag carries a little picture of today's rare sighting rather
  than words (words would be tiny at that size), and stays up the whole time, like a harbor's pennant; it could serve
  every rare sighting, not just the nautilus. Decided: a picture. What it says (suggested): it only flies on a day
  with a rare sighting, so the flag itself means "something special happened today"; the picture says which; a tap
  on it says why, in a little note (like the results card: "A nautilus! The same score in the Bay and the Open Sea")
  and, for one that swims, could bring him into view. To decide with the mockup: stays or fades.
  the designer, Dec 24: the tap note reads like "Rare sighting: Nautilus" with the why; it fades once read, or a second tap
  closes it. Or the tap opens Your fleet at Rare sightings. Mock up both.
  Dec 24: the nautilus caught up with the sea dragon (trailing it at its depth): the move to the bottom lane fixes
  this. Collisions in general (the designer asked about pausing a swimmer until the other is 1/3 to 1/2 a screen away): doable
  at run time (measure the drawings each frame, pause the swim with the Web Animations API) but fiddly, and a fish
  stopping dead mid-water looks odd. Suggested instead: keep lanes that can't meet, and turn the Dec 24 sweep
  (tools/checks/notes/harbor-collisions-sketch.js: every animal x visitor x nautilus, both frames, the first ~90 s) into a check in
  tools/checks, so a new animal or timing that collides fails the checks before it ships.
  Still open (Dec 24): the bottom lane isn't free either: when the day's animal keeps to the upper water (the
  manta, say), the visitor goes low, and that's where the nautilus would drift. Ideas to weigh with a mockup: the
  nautilus goes the visitor's way (right to left) in its lane, but starts already halfway across, so the visitor,
  coming in from the right edge 3.5 s later at about the same speed, never catches him on the first crossing; or he
  takes whichever third of the water (top, middle, bottom) neither the animal nor the visitor is using; or he
  drifts slowly up and down in place by the far end of the pier instead of crossing.
  **Decided (Dec 24):** the nautilus stays in place (option 3), bobbing a little, a box step at most, drawn
  behind the swimmers so the others cross in front of him as they pass. The crab walks on the sand, lower down.
  Some crossing is fine; bunching isn't (two animals overlapping for a while: animals wouldn't). So the collision
  check should fail only on an overlap that lasts (2 s, maybe 4: tune it by watching), not on a quick pass. The check
  runs with our checks, before anything ships; when it fails, we change that animal's lane, speed or start time, so
  in the game nothing has to stop and wait.
  **Keep the harbor calm**: it already carries the buoy (to the next boat), the "Fleet found · Score" pill, and
  now this flag. Everything else lives in the results you scroll up to. Don't let the scene become a teenager's
  bedroom: before adding anything to it, ask what can stay in the results instead, and mock up the whole scene, not
  just the new piece.

## Tap anything in the harbor to hear what it is (Dec 24, a later idea)
- **Step 1 built Dec 25 (the notes):** rules/harborNotes.ts (the words, tested), screens/harbor-scene/useTapNotes.ts
  (what was tapped, the queue: up to 3 waiting), TapNote.tsx (where it opens, edge shifting, the tail on the spot
  tapped, fading over 3.5 s; a tap on it closes it), keyboard buttons for each thing (shown on focus). The rare
  sightings' reasons moved to rules/sightingLines.ts, shared with Your fleet. Step 2, the teaching, done Dec 26
  (rules/harborTeaching.ts): the "Tap anything in the harbor" pill until the first tap, and a pulsing ring on one thing
  at a time (the day's animal, then the pier boat, then the fleet), each gone for good once tapped; all of it stops
  after 3 days. Saved per browser in prefs (harborTips).
- Each thing in the harbor says what it means in a little note when tapped, so the scene stays clean and nobody has to
  go digging. Her lines:
  - the buoy: the next boat and what's left, without repeating the buoy's number as a title (Dec 25: "27 to go,
    27 days in a row" read as a 27-day streak): "Canoe, next. 27 more days in a row to earn it." / "27 more Bay wins".
  - the next boat (grey, in the fog): its name, what it needs
  - the fleet on the horizon: "This is the fleet you just saved!"
  - the boat at the pier (Dec 25): the day it's earned, "Kayak. Nice work, you earned it." (no second line);
    any other day, its fleet line from rules/badges.ts (BADGES note), e.g. "Raft. Lashed together from driftwood. It
    holds, mostly." One source for the words, so the pier and Your fleet never drift apart.
  - the day's animal: "Nice job: fleet found in 3"
  - the visitor: "It's Thursday: the sea dragon is here for a visit"
  - the parrot: "You shared your plays"
  - rare sightings: "Rare sighting: Nautilus" and the why. This may replace the flag idea above.
- The note fades on its own (a few seconds); tapping again brings it back, as often as you like. Suggested: one note
  at a time (a new tap replaces the last); each tappable thing is a real button with the same words for screen
  readers and keyboards; and the first harbor someone sees says once, quietly, "Tap anything in the harbor."
- Mock up first, the whole scene with one note showing (keep the harbor calm).
  Mocked Dec 25 (docs/mockups/harbor-tap-notes-mockup.png, and a live demo: docs/mockups/harbor-tap-ring-demo.html).
  the designer loved the live demo: the pulsing white ring as the invite (gone for good once tapped), the note fading after
  about 3.5 s, "Tap anything in the harbor" fading with the first tap. Build in two steps: the notes, then the teaching.
- the designer, Dec 24, more:
  - Taps queue up: tap the boat, then the narwhal, and the boat's note finishes before the narwhal's opens (this
    replaces "one note at a time" above).
  - A moving animal: does the note follow it or stay where it was tapped? Suggested: it stays where it was tapped,
    with a little tail pointing to that spot (a note sliding along with a sailfish is hard to read). Notes are kept
    inside the frame: near an edge they shift in, or open to the other side.
  - Mouse clicks and finger taps both.
  - Teaching it, a little at a time: on a player's first harbors, one thing gently invites a tap: the boat first,
    then the day's animal, then the fleet, and so on, up to 3 things. If it isn't tapped, the invitation shows for two
    more days, then it's dropped; tapped, the next day invites the next thing. After that, people explore on their own.
  - The scenery has lines too: the lighthouse ("Remote work, alright": where you're working from), the pier ("Keeps
    the current boat"), the rocks and stairs ("Carved hundreds of years ago. No one knows who built them, or how"),
    the sand ("It's just sand"). Not the water or the sky: too big to be a button.
  - Things on the sand speak for themselves: tap the starfish or the sand dollar (or the lobster, the hermit crab) for
    its own note; only the bare sand says "It's just sand."

## Month 2 feels long (Dec 24): decided Dec 25, streak for the first month only
- Decided: the streak helps build the habit in month 1 (with all its prizes); after that, people come back because
  they enjoy the game, not to grind. A little grinding is fine, not non-stop. (Insight Timer made the same switch,
  to total days: "Missing a day no longer means a reset to zero.") Details below still to settle, with mockups.
- Month 1 brings 8 boats (Paper boat to Houseboat, days 1 to 30). Month 2 has only the Catamaran (45 wins, and still
  30 days in a row) and then the Ferry; after that a boat every 30 wins. One missed day in month 2 can mean a month
  of waiting.
- Ideas to weigh (suggested: the first two together):
  - The Catamaran on wins alone (45 wins, no streak), like every boat after it: the streak stays for bragging rights.
  - Small things between the boats, every ~10 wins: the harbor slowly grows (a lantern on the pier, bunting, a gull
    on a post, a rowing dinghy tied up), subtle enough to keep the harbor calm, and shown in Your fleet as "harbor
    keepsakes". Tap-to-explain fits them well ("Hung after your 50th win").
  - Sighting milestones in Your fleet: an animal seen 5, 10, 25 times gets a gold edge on its card.
  - The buoy already shows how close the next boat is; in month 2 it could count down to whichever comes first, a
    boat or a keepsake.
- the designer, Dec 24: mockups before anything is added to the harbor. Leaning: the streak matters only for the first 30
  days (the Houseboat); after that, boats come from playing, and the streak counter stays for bragging rights (with
  the repairs to win it back). On Reddit, or on the web once there's a database (the opt-in accounts above): a "Highest streak" note,
  and when people tie, "4 other people are tied."
- the designer, Dec 24: make the web database mimic Reddit's, so the web version doubles as a test bed for Reddit updates.
  Devvit stores data in Redis (keys and values, plus sorted sets, which suit a highest-streak board), behind the
  app's own server endpoints. Our save code already talks to a key-value SaveStore (data/store.ts), so: give the web
  server the same endpoints and the same key layout, on a Redis-like store (a free Redis host, or Cloudflare with a
  small Redis-shaped layer), and only the server underneath differs between the two. Weigh this when planning the
  opt-in accounts.
- the designer, Dec 24: anonymous players on the web get an ID of their own, kept in their browser, and their server copy is
  cleared after 30 days with no updates; signing up later moves it into a real account (or never). Her idea for the
  ID: the first play plus a timestamp (YGCY + ISO time). Suggested instead: a random ID (crypto.randomUUID) — two
  people could start with the same first guess in the same second, and an ID made from a guess and a time could be
  guessed, letting someone write over another player's save. A friendly label can sit beside it for testing
  (test IDs start with "test-" and could expire sooner). The 30 days: a Redis expiry on the player's keys, renewed on
  every write, does it by itself; it clears only the server copy, never the browser's.
  the designer: no cleanup on Reddit (players there are signed in; their saves stay). On the web, an anonymous player who
  clears their browser loses the ID, and nothing links back to it: that copy just expires.
  Who it's for (Dec 24): the web version is for friends and family, so keep its server small and simple; the
  big audience is Reddit.
  **Decided (Dec 24): a save code.** Every web player gets a short unique code (like FOG-7K2M-QX, random,
  easy to read: no 0/O or 1/I), shown in Settings and Account with: "Save this code to log in on another device or
  restore after clearing your browser", and beside it, "or create an account." Typing the code on any device brings
  the save back. Suggested: enough characters that codes can't be guessed, a limit on wrong tries, and a copy button.
- Dec 26: the no-server backup (docs/IDEAS-AFTER-LAUNCH.md, "Back up / Restore") is still unbuilt. A short code like
  FOG-7K2M-QX can only point to a copy on a server; text that works with no server must carry the whole save.
  Measured on the real save fixture: about 13,000 characters as JSON, about 2,100 compressed (gzip, then
  URL-safe base64, with a "FOG1:" prefix and version). Suggested: a "Copy my save" button giving the compressed
  text, "Paste a save" checking it with checkSavedText before asking to replace; a .json download as the
  readable option. Decide before building.
- Dec 27 decisions: no curly braces or colons for players to copy, so a packed code of letters and numbers, as
  short as we can make it (more work on our side is fine). The buttons go at the bottom of the fleet page, with the
  settings. Pasting a save first shows a short summary to spot-check (games played, current boat, most sightings in
  the Bay, most in the Open Sea), then "Load this" or "Cancel".
- Packing idea (Dec 27): save the first day played, then one slot per day after it (0 for a day not played). Each
  slot holds the day's outcome per mode (won or not, guesses, hints) in about a byte; boats, streaks and badges
  follow from the wins, so they need not be saved. Replaying each row from the stored guesses would also work
  (the day's answer comes from its date), but costs about eight times the length, so outcomes only, plus the
  sightings with their day numbers, and the guesses of a game still in progress.
- Estimates (not measured yet): full history about 190 characters for the test save, about 1,200 after a year;
  progress only (no day-by-day history) about 60 characters, staying that size. To compare both before choosing.
- Decided (Dec 27): full history, stats only. Each day keeps its result (won or not, guesses, hints), never the
  rows, so a restored day can't be reviewed with Knuth (the same rule the Training plan already has for days played
  on another device). Its Harbor log row shows the result and the day's answer fleet, with a line saying rows aren't
  kept in a save. Idea for that row: instead of a review button, "Play this day again" (just for fun; it doesn't
  count), since the day's answer comes from its date. No grayed-out button: a short line explains instead.
  Also decided: the save keeps the full rows of the last 7 days, so this week's games can still be reviewed
  (with Knuth) after a restore; older days keep stats only.
- Simulated sizes (Dec 27, a packing sketch on made-up play, before the real packer): with each game in 4 bits
  (not played, won in 1 to 12, lost, or "details follow" for hints, Replay or a late play), sightings with their
  day numbers, boats and looks worked out on load from the results, and the last 7 days' rows:
  about 250 characters after 3 weeks, 400 after 3 months, 1,000 after a year, 1,900 after two years.
  Saving boats and looks instead of working them out adds about 100 to 250.
- Boats in the code (the designer's idea, Dec 27): the boats in a fixed order, one small number each: 0 not earned,
  1 earned and sailing in the Bay look, 2 in the Open Sea look, 3 and up the later looks (gold, jewel). About 11
  characters for all 21, and it says outright which boats the player has, so a later rule change can't drop one on
  restore. The day each boat came is worked out by recounting the wins (dates added only if that proves unreliable).
- Simplified (Dec 27): a handy backup for a few players, not a database, so "looks about the same" is enough.
  The code keeps each day's result (with its real date: stats and streaks need it), the boats array with the looks
  earned, sighting counts, repairs (with the days they mended), golden spyglasses, compasses, a few settings, and
  the last 7 days' rows. The original dates of boats, looks and sightings are not kept: after a restore they're
  dated the restore day. A real database later can store everything.
- Better (the designer's idea, Dec 27): keep the dates by hanging events on the day slots. A day's position in the
  array is its date, so whatever happened that day rides along in its slot as small codes: a boat look earned
  (which boat, which look), a sighting (which kind), a mended day. No date is written twice; about one character
  per event, roughly 100 more for a year. So boats, looks and sightings keep their real dates after a restore.
  The boats array then only says which look each boat sails in (a choice, not a day).
- Built (Dec 27): the packer, data/saveCode.ts (with data/saveCodeBits.ts and tests). One slot per day with that
  day's Bay and Open Sea results built in; boats, looks, sightings, repairs, golden Spyglasses, compasses and cups
  as events in their day's slot; then the sails, the test extras and a few settings; two check letters at the end.
  Measured: the real test save (59 results) is 160 characters; a made-up year (651 results, every boat and look,
  about 50 sightings) is about 1,200. Every save tested comes back exactly the same.
- Built (Dec 27): the last 7 days' rows in the code (recentGames; marks scored again from the answer on restore).
  A typical week adds about 200 characters.
- Not on Reddit (Dec 27): the section shows only when the save layer offers save codes (an optional part of the
  GameApi that the web version has and the Reddit version leaves out), so there's no platform check in the screen.
- Built (Dec 27): the save section (screens/fleet/SaveSection.tsx, data/saveCodes.ts), checked in Light, Dusk and
  Storm (docs/mockups/save-section-built.png). Loading keeps the code that was here before under
  "save-code-before-load", so a mistaken load can be undone by pasting it back (no button for that yet). After a
  load the page reloads and opens on today's board.
- Built (Dec 27): a finished day whose board isn't on this device (loaded from a save code, or played on another
  device) opens as a Replay: a fresh grey board with "Playing again, just for fun: only your first game counts."
  The first game's result stays (docs/mockups/replay-restored-day.png). **The simple save is done.**
- Later, if wanted: an Undo for a mistaken load (the old code is already kept), and the fleet page opening after a
  load instead of today's board.
- Mockup (Dec 27): docs/mockups/save-section.png, drawn into the real fleet page under Settings. A "Save your
  progress" section: "Your save code" card (the code in a box, Copy my save, "Copied ✓"), "Load a save" card
  (paste box, Check this save), the summary to spot-check (games played and won, days, current boat, Bay and Open
  Sea sightings, "Loading replaces the progress on this device", Load this save or Cancel), and the typo message.
  Approved Dec 27. When built: check it in the Storm look too (the mockup showed Light and Dusk only).
- Later: a separate Settings section or page, since the fleet page holds a lot now.

## The practice pool (Dec 24, an idea for later)
- In practice, the game options get a "Practice pool" button: a page of the animals found in practice, each added
  as it's first found there (the pastel and jewel crossovers, the sea urchins, and the rest). Practice counts nothing
  else, so this is its own little collection. Decided: each animal once (no counts); every practice animal shows as
  a shadow until it's found, so you can see what's left. Just a casual way to play practice. Still to decide: whether
  the urchins' Rare sightings cards in Your fleet move here. Mock up first.

## A new animal: the orca (Dec 24)
- **Decided Dec 26 (docs/TRAINING-PLAN.md, "The orca"):** beat or tie Knuth on the day's Open Sea and the orca comes,
  taking turns with the day's animal in the harbor. Drawn Dec 26 (docs/mockups/orca.html; beside the other big swimmers
  in docs/mockups/orca-compare.html): sleek, crisp black and white (not the shark's cream), the fin swept back, a big
  eye patch, a half-egg side patch, a paddle side fin, curling flukes straight out behind. Her own move is still open
  (a breach now and then, or her fin cutting the water).
  Her black is "a little not optimal" (Dec 26): run with it for now, revisit the color later.
  Her move, decided Dec 26: her fin cutting the water, on the day's animal's own path (taking turns, no new lane). Built
  that day: the turns and a gentle bob; the fin move itself is still to do.
- **Idea (Dec 26): beat the bot.** In Training, finish in fewer turns than the pilot and the orca comes: a killer
  play, a killer whale. Just a note; nothing decided or built. (Ties in with Training's badges: docs/TRAINING-PLAN.md.)
- Asked for by someone the designer shared the game with: it's their favorite. Draw it in the game's style (mockup first,
  with the simple eyes) and find it a place. Options to choose from: a weekday visitor (a day shared with another,
  every other week, as VISITORS allows), a spot on a ladder (the Open Sea's serious animals), a rare sighting, or the
  orca as a streak or Harbor log reward. Then its own lane and move in the harbor (a breach, like the beluga?).

## Running tab: fix Mon/Tue (Dec 19). Until then, only bugs that stop play get fixed
- **Dec 24: queued, in this order.** Motion mockups sent for the anglerfish (lure sway + lunge), baby turtle
  (fast paddle), narwhal (slow roll), whale shark (tail sweep, lazy S), the seahorse school (slower bob, lean, fin
  shimmy) and three cuter Dumbos: build what she picks. Then the win screen wording (caption line, "Every voyage leaves
  a different harbor behind…", "Today's harbor") and the one-year ending (kitchen sink, sunken trophy, tap to toggle).
  Done Dec 24: sailfish and shark faster, the visitor swims in 3.5 s into the win screen, Options box readable at dusk.
  Already done: frosted results cards (58%), results roll up only once per game (data/harborSheet.ts).
- **Decided (Dec 24): the golden galleon stays at 360 wins; the year's ending comes 5 wins later, at 365.**
  After the galleon, say so somewhere (the galleon's card or the win screen): a line like "5 more wins to finish your
  year". Wording, and how it relates to the trophy (now: every boat in all four looks), to settle with the designer.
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
- **Trophy, decided (Dec 24):** the trophy comes in the first year, at 365: the game "ends" there. Maybe the
  year-one trophy is brass or silver, and finishing a second year (the extra boat colors) earns a gold one.
- **Trophy look, decided from mockups (Dec 24; docs/mockups/trophy-mockups.html, round 3):** year one is a
  silver cup for the Bay and a gold cup for the Open Sea, engraved with the date it was won (small, in the metal's
  darker shade). In Your fleet the day-one paper boat floats in it; in the harbor (and sunk on the sand) just water,
  no boat, so it never looks like a sunken boat. Year two: the same cups heaped with a little mountain of gold coins
  and gems (no background heap), pearls spilling over, two-tone sparkles (cream with a gold edge, so they show on
  light backgrounds too).
  **Engraving (picked Dec 24, docs/mockups/trophy-engraving.html):** an italic month ("December"), a thin rule with a
  dot, then the day ("24"), in Georgia, the metal's darker shade; the year split across the black base, "20" on the
  left of the little plate and "27" on the right, in the cup's own metal color.
- **Practice redesign, decided (Dec 24; docs/mockups/practice-spots-mockup.html, round 3).** Practice drops
  its Bay / Open Sea size switch. "Play: Bay / Open Sea" presets (Bay: Each ship, 4 spots; Open Sea: Totals, 5
  spots) set the picker in one tap; "Make your own": Each ship / Totals, then Spots 4 to 8 with Each ship, 4 to 6 with
  Totals (no grayed-out numbers: 7 and 8 just aren't there). Guesses: Each ship 6 at 4 spots, +1 a spot (10 at 8);
  Totals 8 at 4, 10 at 5, 12 at 6. Changing spots starts a new practice fleet. Needs the spots in the game state
  (about a dozen places read MODES[mode].slots) and the board's --slots set from it (sizes tried: 48px max, rows 44
  to 32px). Everything is selectable until the first row is logged; after that the picker grays out, and tapping it
  opens a small popover: "Start a new game to change these." Algorithm check (Knuth, totals): 5 spots avg 4.8 worst 6; 6 spots avg 5.3 worst 7; 7 about 8; 8 about 9.
- **Idea, later (Dec 24): a harder Bay, 5 or 6 spots instead of 4, and able to switch back.** The size is one
  number (rules/game.ts: MODES.easy.slots, with maxGuesses beside it), and the board already draws 5 for the Open
  Sea. What else it touches: each day's fleet is worked out from the date and the size, so a change needs a start date
  (from that day on, the Bay has 5) or old Bay games would no longer match their answers; the Bay's sightings ladder
  and the averages are tuned to 4-spot scores; the help text and the README say 4. Try it first in Practice: the
  Open Sea size with the "Each ship" marks plays just like a 5-spot Bay.
- **Far-off idea, not to build (Dec 24): a second quest after two years**, like the original Legend of Zelda:
  offer to start over, re-earning every boat and sighting in a similar but slightly different version, with a way to
  look back at the old scores.
- **One-year ending, more (Dec 24):** a year should mean 365 wins. Right now the golden galleon, the last boat of
  year one, comes at 360 wins (rules/badges.ts: days 360, "A full year: 360 wins"); the trophy is a separate thing,
  every boat in all four looks, which takes the second year. Decide: move the galleon to 365, or keep 360 and put the
  kitchen sink at 365. The second year keeps its few extra boat colors. the designer doesn't expect anyone past two years.
  **The biplane:** on the 365 win screen a biplane pulls a banner across, the most forward thing in the scene (in
  front of the lighthouse and the boats), on its own path, higher or lower than the albatross (or move the albatross).
  A fairly long message ("You did it, champion…"; wording to decide together).
- **Accounts, planning only (Dec 24): not before Christmas; plan it together first, maybe mockups, then build
  once.** the designer would rather settle the design before building than build and redo. Her thoughts so far:
  - A separate Settings button, with two parts: Settings and Account. Move today's settings there, and give them one
    more pass (Descriptions / quiet mode: keep or remove?).
  - "Create account" explains the benefits: compare scores, sync across devices. And says plainly that progress lives
    in this browser now, so clearing browser data loses it; an account keeps it.
  - Username plus a shared group password or your own. Needs a password reset. Maybe a magic link (email sign-in)
    instead of or beside passwords: open question. No money or private data, so keep it light, but pleasant.
  - **Moving existing progress in (Dec 24):** creating an account copies everything already in this browser
    (results, boats, looks, sightings, streak) up to the account, once. Open questions: what if the account already
    has progress from another device (merge day by day, keeping the first game played each day?), and whether the
    browser copy is kept as a backup. data/migrate.ts already moves saved data between formats, a starting point.
- **Later (Dec 24): saved progress on a small server, opt-in.** Off by default; progress stays in the browser
  as now. A "Save progress" button somewhere, with a note like "Progress is saved in this browser. To keep it across
  devices, create an account." Baby sign-in: pick a username, then either a shared group password or your own. Lets
  family share real "Everyone today" harbor scores. Plan: plug a server store into
  data/store.ts (the same seam the Reddit version used); Cloudflare Workers + D1 free tier (no pausing; Supabase's
  free plan pauses after a quiet week). Cost for a family: $0/month. A shared code keeps strangers out but isn't
  real security: game scores only.
- **Next game is unclear (Dec 24):** after the Bay, the "next" suggestion says something like "Try December 5"
  with no reason why. the designer will look at that screen and mock up what she wants; then go through it together.
- **Fixed Dec 22:** the stray text by row 1 was the anchor legend, covered on wide screens whenever the Morning /
  Noon switch made the head taller (every game, not only replays): the head's grid row now grows with it.
- **Replay, iPad (Chrome, ~1180 wide), Noon fleet:** a stray bit of text ("…ight …") peeks out between the key
  panel and the fog card by row 1. It's probably the mode description line ("Bay (easy): an anchor under each ship
  tells you…") under the taller noon head, half covered by the panel. Check the head height with the board switch
  in replay too.
- **Question to answer (Dec 21):** when and where do the albatross and the red and blue lobsters show up now
  while playing? The plane flies over during a game; these should turn up during the game too. Lots changed (the
  harbor, two boards), so check every rare sighting's trigger and where it appears: in the game, on the win screen,
  in the harbor.
- **Next piece, planning (Dec 22): separate animals for the Bay and the Open Sea** (builds on the Dec 21 note below)
  - Whale (1) and beluga (2) stay in both, but the Open Sea ones look a little different (other colors; maybe the
    Open Sea beluga blows a rainbow ring).
  - Bay wins are mostly 3 or 4, so pick the best animals for those spots. 5 and 6 get slightly different animals,
    maybe the seahorse at 5. The Bay keeps pink seahorses; the Open Sea seahorses come in many colors.
  - Cut the Bay from 6 rows to 5: with 6 you can't lose (five one-ship rows show every spot, so row 6 always wins).
  - the designer, later Dec 22: take the manta out of the Bay. Open Sea gets interesting fish, other sharks, deep-sea
    creatures people love to see (mid-water swimmers, not bottom ones like crabs). Open Sea wins mostly land 4–9,
    rarely 10. The last-row animal should go with the walrus (Bay) / pink walrus (Open Sea) theme. The Bay seal
    sits on the rock.
  - Claude's sketch (Dec 22 chat): Bay = whale, beluga, sea otter, octopus, seal (last row, with the walrus),
    turtle, pink seahorse. Open Sea = blue whale, rainbow-ring beluga, manta, hammerhead, whale shark, sunfish,
    sailfish, jellyfish, many-color seahorses; narwhal on the last row with the pink walrus (Arctic pair).
  - the designer's picks (Dec 22, after the mockups in docs/mockups/animals-2026-12-22.html): Bay = whale, beluga,
    octopus, seal on the rock, pink seahorse (last row); the baby turtle replaces the sea turtle (maybe 6th). Theme:
    baby animals in the Bay, more serious ones in the Open Sea (seahorses aside). Loved: Dumbo octopus, rainbow-ring
    beluga, baby turtle. Round 2 fixed the anglerfish, narwhal tusk, whale-shark eye, sea dragon, and gave the
    rainbow spout one color per jet. Round 4: the spout and beluga ring are iridescent (pastel shell / soap-bubble
    colors: pink, gold, mint, sky, lavender), so they read as whimsy, not a flag. A squid could come back too.
  - Art rule (Dec 22, from the big seahorse test): wherever two parts meet (necks, fin roots), either draw them as
    one continuous outline, or add a bridge shape behind them (filled, no outline). Watch strokes: two outlined
    shapes overlapping leave a seam line.
  - **the designer's plan (Dec 22 evening):**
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
  - **Idea (Dec 22): the one-year ending.** After a year of winning, the win harbor becomes the kitchen sink:
    every rare sighting at once, both walruses waving. "Such a cool ending to the game." It comes back every 365 days
    (Dec 22). The day after, the Fleet Admiral
    trophy sinks to the sand at the bottom of the harbor and sits there forevermore. Once won, tapping the sunken trophy
    toggles the harbor between the kitchen sink and that day's regular view. When built, add test addresses
    for each (e.g. a `&trophy` preview option for the sunken trophy), so it can be seen without seeding 960 days.
  - **Later experiment (Dec 22): make the Dumbo octopus even cuter,** from her reference photo: a rounder
    dome head, ear fins set high and flared out like little elephant ears, small widely spaced black eyes, a soft
    peachy-orange body, and webbed arm tips that curl up at the ends.
  - Not yet: practice or play against an AI.
- **Idea, undecided (Dec 21):** make the Bay and Open Sea harbors look different. Maybe the lighthouse colors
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
- **Later (Dec 23): the daily visitor enters a few seconds after the win screen begins,** so the eye goes to
  the day's sighting first (today visitors start mid-crossing, at the same moment as everything else).
- **Feedback on the harbor win screen (shared by the designer, Dec 23).** Verdict: "closer to a collectible diorama than a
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
- **Keep:** the designer loves the gray look for a replay that doesn't count (styles/skin/carried.css, `.is-replay`). Don't lose
  it in the CSS refactor.
- **Harbor, Safari:** check on the iPad that the next boat and the sand shadows now show gray (they use SVG filters
  since Dec 19, because Safari ignores CSS filters inside the drawing).

## Testing docs (Dec 18): DONE Dec 19 (only ?answer= works outside localhost; starred in TESTING.md)
- Check which test add-ons (?test, ?fresh, ?seed, ?add-rare…) work only on localhost and which work in other places
  too (TEST_HOSTS in src/data/config.ts). We think only one works elsewhere. Make docs/TESTING.md say so plainly,
  with a star on the ones that work outside localhost.

## CSS rethink (Dec 18): started on the `css-refactor` branch; the plan and progress are in docs/CSS-REFACTOR.md
- **Why:** six weeks in, dusk still turns up problems, and more themes may come. the designer doesn't like BEM (a class on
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

## Testing notes (Dec 17–18): notes only, not now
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

## After the next batch of changes (Dec 17)
- **Code review:** once the next batch is done, review all of it: the boat and animal animations, the harbor, the rewards
  rules and the results cards. Keep it tidy and consistent.

- **Seahorse head clipped on desktop only (Dec 18):** its rise cuts the head off under a border on the
  desktop browser (likely Safari); fine on the iPad. Low priority; not reproduced in Chromium.

## Ideas (Dec 17 late): notes only, not now
- **Wave lines on grey ships** look bluer or darker than the ship and stand out. (Dec 18: made fainter on boats not
  earned yet; check it on the iPad.)
- **Animal sightings come alive** (first version built Dec 18, with a TEMPORARY preview in Animal sightings: all
  move when none is picked, or tap one. Once the designer has reviewed them, remove the preview so only the animal you just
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
- **Hermit crab direction (Dec 18):** it faces left, so it should exit to the left and drop the shell, then come
  back in from the right and pick the shell up (now it's the other way round).
- **DONE Dec 18 (after the designer's review): the temporary preview is gone.** Animal sightings in Your fleet stay still; each
  animal moves on its results card. A won rare-sighting card toggles its move with a tap (InfoCard `pressed`,
  aria-pressed). Original notes:
- **Rare sightings after the review (Dec 18):** a rare sighting plays its move when you first get it. In Your
  fleet, tapping a won rare-sighting card turns its move on, and tapping again turns it off, as a little easter egg.
  Not won yet: no move and no toggle. This replaces the temporary preview for the rare sightings.
- **DONE Dec 18 (the designer decided): when a boat is won too, the animal on the win screen stays still, unless it's the
  first time that animal has been sighted** (ResultsPanel: firstSighting from the fleet's sighting counts; is-still).
  Earlier notes:
- **When animals move on the win screen (undecided):** only showing it the first time was ruled out, because you
  might miss it. Options: (a) the animal moves only when no boat was won that day; (b) the boat moves first, and the
  animal starts a few seconds later.

## Rewards rethink (Dec 17 night): talking it through, nothing changed yet
- **Dec 18: the plan is in docs/REWARDS-PLAN.md** (questions for the designer first, then its own branch).
- **The flaw:** after a broken streak, wins keep counting while the 30-day streak rebuilds, so two boats can land on
  back-to-back days (boat B on day 30 of the new streak, boat C the next day).
- **the designer's direction so far:**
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

## Next (Dec 17 night)
- **Mode tab colors:** Bay, Open Sea and Practice each get their own color when chosen, and Open Sea stands out most
  (it's the showcase). Mockups made: A, Open Sea burnt peach; B, Open Sea gold. Both have Bay sea green and Practice
  slate. the designer is still deciding.
- ~~**Results cards, bigger art and fewer words**~~ (done Dec 18: art 2.8×, centered; "Sighted in 6"; "Next up:
  Houseboat"; one line, whichever is further from done: "5/30 day streak" or "38/45 Bay wins". Kept the picture above
  the name; the designer's list had the name first, so check which she prefers.) the designer's layout: animal and boat bigger and more centered.
    Sighting card: "Sea turtle" / art / "Sighted in 6" / "See your sightings".
    Next-boat card: "Next up: Houseboat" / art / "5/30 day streak" / "See in fleet".
  This shows the current streak (today nothing says a streak broke). Open question: the boats past the first month
  need wins as well as a 30-day streak, so the card needs a short way to show wins when they're what's left.
- **The results screen still feels busy overall** (Dec 17: just noting it, no plans yet). On it: the score row (5
  numbers), the score formula line, two cards, Next, Keep playing (3 buttons), This game (2 buttons), Replay.
  the designer likes having the next actions there, but they look like a lot and don't call to action well enough. Thought:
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

## Cozy pass (Dec 6: "the old version felt more cozy") — first round done Dec 6 night, see COZY-PASS.md
- Compare the old build and the new one side by side, same game states, and name what's different before changing
  anything. Suspects: the drifting clouds over the fog card (their position/size was layout, so the carry-over
  dropped it), blank gaps from the fixed heights, fresh sizes/spacing that are roomier than the old hand-tuned ones,
  and soft glows or corners on parts that were renamed. the designer will drop more notes here as she plays.
- The "old" to compare against is the version submitted to Reddit (the Dec 4 zips, last: 2026-12-04-wincard).
  Exception: the desktop tray beside the board (mockup B) is new on purpose; keep it, don't compare it back.

## Harbor log (Dec 6, from playing on Reddit)
- **Unsolved jumps to the nearest week with an open game.** Today "Unsolved" only filters the week on screen, so
  a new week shows "All clear this week" even when older weeks still have unplayed games. Picking Unsolved (and
  the week arrows while it's on) should go to the closest week that has at least one unplayed game.
- With nothing to show, the empty ledger page is drawn as a thin strip above "All clear this week". It should
  look like a blank ledger page instead: full height, ruled lines and margin line, with "All clear this
  week. Every fleet found." written on the page.

## From the outside code review (Dec 6)
- **Before the Reddit/server version:** when the store can't hand a saved game over right away (no `peekGame`),
  show a loading state and keep the board inert until `loadGame` resolves; otherwise a server answer could replace
  moves the player already made. Same for the welcome-card decision in App.tsx: decide before the game is playable.
  (The web version is fine today: `peekGame` is synchronous.)
- `rules/game.ts` imports `testGame` / `trialAnswers` from `dev/flags`: pass answer overrides into puzzle
  generation (or wrap it above `rules/`), so `rules/` is pure again.
- Pop-ups: the page behind could also be made `inert` while one is open (focus is already held inside and returned).

## Gameplay (Dec 7)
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

## A gold coin treasure (set aside Dec 26)
- Drawn for Training (an uneven doubloon stamped with the schooner) but not used: one guess already earns the whale.
  Kept for a later idea. The drawing is in docs/mockups/training-treasure-drawings.html.

## Code review, Dec 26 (to do, in this order)
- **Done:** names and family out of the public files, with `tools/checks/privacy-check.py` to keep it so; the diary
  notes (who said what, on which day) taken out of the code comments. Still open: the old commits on GitHub keep the
  names. Decided: the history stays as it is. This is an open learning project, and the history shows how it grew.
- **Test switches leak into the rules:** `rules/game.ts` imports from `dev/flags` (testGame, trialAnswers) and
  `data/config`. The rules should be handed those values, not reach for them.
- **GameScreen.tsx does too much** (277 lines): guessing, replay, practice, timers, pop-ups and layout. Split it into
  pieces with one job each; send a short plan of the pieces first.
- **The CSS:** one component's look is spread over many files (the main button in 8), 214 of 665 class names appear
  in more than one file, and 73 selectors were boosted with `:root` just to win, multiplied by three themes. The plan
  (kept in its own planning doc): one component, one style file, nothing else can reach it, with CSS Modules (built
  into Vite); about 25 shared values as theme variables; a check that fails the build when a rule breaks; and
  styling waits until the game works in gray.

## The Open Sea paper boat (feedback from two testers: the black one looked like a bug)
- Why: Open Sea boats are drawn with their colors inverted, which turns the all-white paper boat nearly black.
- Decided: the Open Sea paper boat gets its own drawing on fancy paper: the light paper as the hull, a pale sail,
  and a thin blue diamond lattice with a dot in each diamond (docs/mockups/paper-boat-patterns.html). Waves were
  ruled out (they'd look like the boat is sinking); pinwheels read as motorboat propellers. Colors decided: a peach
  sail (#F6DCC6) and a lavender hull (#E1D8F0) under the blue lattice (#7FA6C8), edges as the Bay's
  (docs/mockups/paper-boat-sails.html).
- The new-boat card: a "New boat" label, and the line "Yours for your first Open Sea win" in place of "Open Sea ·
  First win" (option 1 in docs/mockups/paper-boat-sea.html).
- Every boat in both looks (docs/mockups/boats-both-looks.png): the inversion turns white and cream parts (sails,
  cabins, flags) nearly black. Most affected: the paper boat, then the tall ship (all sails black), the ferry, ocean
  liner, houseboat, lightship, paddle steamer and icebreaker (black cabins), the golden galleon (black sails), the
  catamaran (one black sail) and the raft (black flag). Fine as they are: kayak, rowboat, canoe, gondola, outrigger,
  cargo ship, longship, pirate ship and submarine. The ghost ship's Open Sea loss uses its own night drawing.
  To decide (mockups first): a gentler Open Sea look for every boat, one that keeps whites light and only shifts
  the colors, instead of a full inversion; or fancy-paper style redraws like the paper boat's for the worst ones.
- Review of the Open Sea looks, boat by boat (decided, not built):
  - Keep as they are: catamaran (but more contrast on the water), lightship and paddle steamer (fun color mixes),
    cargo ship (the pastels read like an alternate universe and set the tone), longship, pirate ship.
  - Too black, fix: houseboat, ferry (upper decks), icebreaker (cabin), ocean liner (one stack too dark).
  - Lightship: its light can't be brown. Use a color light really has: amber, orange or a pale blue.
  - Submarine: yellow for the Open Sea.
  - Tall ship: sails in peach, blush or lavender, like the paper boat. Worth a look at historic sail colors
    (tanbark red-brown sails, junk sails dyed red with tree bark) as an alternative.
  - Golden galleon: the Bay look is right; the Open Sea one is a letdown and should feel more golden, not less.
  - Contrast on the Open Sea water is too low for the icebreaker and houseboat hulls, the catamaran, the ferry and
    the ocean liner's upper hull, which blends in.
  - Color mood for the Open Sea: unusual colors such as purples are welcome, in the cargo ship's spirit, as long as
    they don't look space-alien.
  - Rule: the Open Sea boat is always the prettier, more special one. Each boat gets its own Open Sea colors instead
    of the inversion. Golden galleon: gold is the Open Sea's; the Bay galleon turns silver.
  - Built: art/seaPaint.ts (each boat's Open Sea colors, the silver Bay galleon), art/recolor.tsx, and the paper
    boat's lattice drawing in art/Boat.tsx. Result: docs/mockups/boats-built.png.
  - Bay galleon: rose gold (built; options were in docs/mockups/galleon-bay.png).
  - Idea: the submarine surfaces when picked in Your fleet: tap and it rises up through the water, tap again and it
    sinks back so only the periscope and tower top show. Would replace today's see-through water. Slow and smooth;
    with reduced motion it just switches. Mockup: docs/mockups/submarine-surfaces.html. Built Dec 27
    (submarine-surfaces-built.png): it surfaces when picked and dives when another boat is picked (a second tap on
    the same boat is already the double tap that changes its look).
  - Idea: the Bay (rose gold) galleon carries treasure: when it comes alive a small chest tips out and spills gold
    and silver coins (the set-aside coin with the schooner stamp, plus a silver one), loose pearls (no shell),
    coral and sea glass, once, then rests. Approved Dec 26 (docs/mockups/galleon-treasure.html). Built Dec 27 on
    the Bay galleon's new-boat card (galleon-treasure-built.png). Coins live in art/Treasures.tsx now. Bay only:
    the Open Sea galleon is the gold ship itself.
    Keep it calm, no repeating sparkle. Mockup: docs/mockups/galleon-treasure.html.
  - New-boat card: built Dec 27 for every boat look (rules/boatCards.ts: newStepCard). A "New boat" label (or "New
    look" when the boat was already in the fleet in another look) and a sentence: "Yours for your first Open Sea win.",
    "Yours for 7 days in a row in the Bay.", "Yours for 30 more Bay wins." (docs/mockups/new-boat-card-built.png)
  - Paddle steamer: keep its pale blue hull and add a thin dark edge (#3E4A47) so it shows on the day water
    (decided; paddle-steamer-hull.png). Its cabin and wheel spokes turn the puffs' gray (decided: option B in
    paddle-steamer-cabin.png). The windows and smokestacks still outline it at dusk. Fallback if it reads too quiet
    in the game: dark cabin with light spokes.

## The albatross and lobster on the fog card (decided direction, not built)
- Once the albatross lands by the score it is too small to tell what it is or why it came. Leaning: show a short
  line of text beside it (for example "Albatross: every ship right, every spot wrong"), instead of hiding that
  behind a tap. The other choice was to let it take up more space.
- The lobster (an albatross on the very first guess) shouldn't fly in: a flying lobster could feel like a jump
  scare. Idea: it climbs up from the bottom of the board, using the rows like the rungs of a ladder, then settles
  by the score with the same short line of text.
- Mockups first: the landed albatross with its text, and the lobster's climb, on a phone-sized board.
- Mockups (Dec 27): docs/mockups/albatross-label.png (now; A: the fog card's top line becomes "An albatross! Every
  ship right, every spot wrong."; B: the same line under the fog card) and docs/mockups/lobster-climb.png (it climbs
  up the board's right edge from row 5, row to row, then settles by the score with its line). To choose.
- Decided (Dec 27): B, the line under the fog card. When it wraps to two lines it gets tight: give it a little more
  room, and it's fine if the last word overlaps the boats slightly. The lobster's line says what the albatross's
  does, plus the first row: "A red lobster! Every ship right, every spot wrong, on your first row." (blue on the
  Open Sea).
- Built Dec 27: the line under the fog card (FogAnimalLine) and the lobster's climb (LobsterClimb.tsx;
  docs/mockups/lobster-climb.mp4). Lobster climb approved (Dec 27). As built: a small side-to-side sway as it climbs, a short pause on each row
  like a rung, then it settles by the score. With reduced motion it just appears there.

## The pier boat takes a lap (idea, Dec 26)
- In the harbor, the boat at the pier just sits there while the lighthouse and the animals draw the eye. Idea: tap
  the pier boat and it takes a lap: it leaves the pier, sails off to the right (out to sea; it can't go left, that's
  land), turns around off screen, and sails back in to its spot. Same spirit as the surfacing submarine and the
  treasure galleon.
- Notes: the pier boat already sails in from the right when it's newly earned (the is-arriving move), so the
  return half can reuse that. Tapping it today opens its note, so decide: the note and the lap together, or the lap
  then the note. One lap per tap, nothing that loops; with reduced motion, no lap. The submarine and galleon would
  keep their own moves at the pier. Mockup first. Mockup (Dec 27): docs/mockups/pier-lap.png, in frames.
  Built Dec 27 (usePierLap.ts; pier-lap.mp4): the note shows and fades, the anchor comes up, the boat sails out to
  the right, turns and comes back. One lap per tap; none with reduced motion or while it's arriving.
  Dec 27 follow-ups, built: the anchor is plum-black iron by day and dusk, moonlight on Storm. The teaching ring
  is drawn inside the scene right after the thing it circles, so whatever stands in front (the pier boat before
  the fleet) stays in front of it; it's moonlight on Storm too (docs/mockups/ring-and-anchor-built.png). An
  albatross or lobster still on its way fades out if the next row is logged first. Settings has "Albatross and
  lobster moves" (on by default): off, they just appear by the score.
- The designer's first thought on the order: the note shows first, fades, then the boat pulls up its anchor (or some small
  "setting off" moment like that) and sails out, then comes back. Just an idea, to explore in the mockup.

## Quiet mode: give it a new job (idea, Dec 26)
- Quiet mode may no longer hide much text, since a lot was cleaned up. Check what it still does. Idea: reuse it as
  the switch that turns off the harbor's pop-up notes for players who don't want them.
- Checked (Dec 27): quiet mode is the Descriptions setting (Settings: On, Off, or Auto, which turns them off after
  4 wins). It still hides nine how-it-works lines: the fog card's "4 ships are out in the fog", the mode line under
  Bay / Open Sea, the share key under Copy result, the intro lines of five fleet sections (Animal sightings, Rare
  sightings, Your fleet, Ship's stores, Weekly visitors), and the score note under Averages; plus the one-time
  notes-flag tip. So it still earns its place.
- The harbor's notes open only when tapped (the player asks for them). What appears unasked is the teaching: the
  "Tap anything in the harbor" pill and the pulsing ring (rules/harborTeaching.ts), for the first 3 days.
  Suggested: Descriptions Off also hides the teaching pill and ring, since they're how-it-works help too, and the
  setting's line says so. The tap notes stay (a tap asks for one). To decide.
- The albatross label (mockup Dec 27) is a moment, not a how-to, so it would show whatever the setting.
- Decided and built (Dec 27): one switch, not two. Descriptions Off also hides the harbor's teaching pill and ring
  (useful for a player who starts over and doesn't want them again), and the setting's line says so. Tapped notes
  still open.

## The treasure chest in the save code (Dec 27)
- The chest (`fog:chest`, data/chest.ts) isn't in the save code yet, so a load on another device starts with an empty
  chest. Add it at the end of the code (lists are append-only), with a test.

