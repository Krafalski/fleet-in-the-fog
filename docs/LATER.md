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
  chest. Add it at the end of the code (lists are append-only), with a test. The same for the practice chest
  (`fog:practiceAnimals`, data/practiceChest.ts, Dec 29).


## Review mode notes (from Dec 27, about a day of playing)
Notes only while the designer test drives; code changes only for bugs (each fix noted here with its commit).
- (Dec 27, a 9-row Open Sea game, score 20, with about 4 Lookouts and 4 spyglasses) The finished board doesn't show
  the hints used (which ships the Lookouts ruled out, which spots the spyglasses pinned, and when). It should.
- (same game) Hints should cost skill. Today a hint gets no skill score of its own, and each row's skill is judged
  against the fleets left with the hints already counted (docs/TRAINING-PLAN.md, "With Lookouts and spyglasses"), so
  4 Lookouts and 4 spyglasses left her skill at 94. Decide how hints count: in skill, as their own line on the
  Summary (for example "Hints: 4 Lookouts, 4 spyglasses"), or both.
- (Dec 27) The finished board (Show my guesses) should have a button into the review with Knuth too.
- (Dec 27) The review needs a key: what the glow, the dashed ring and the dimmed ship mean, and where the hints were
  used. The hint lines ("Lookout: the coral yacht ruled out, 1,290 to 446 fleets.") show only under Your stats on the
  row each hint came before, which is easy to miss; consider marking those rows on the boards too.
- Bug, fixed Dec 27: Knuth's board "from your clues" kept adding rows after his pick was the fleet (rows 5 to 9 all
  "found"). It now stops at the row where he'd have found it, and Comparing our guesses shows — for him after that.
- Bug, fixed Dec 27: on the winning row, "you could have known" said every ship "had to be in" its spot and "You
  didn't place it there after that". The last row has nothing to add, so it says nothing now (with a test).
- (Dec 27) Show the hints on the boards too, on the rows they came before, not only as lines under Your stats.
- (Dec 27) "You could have known" needs its reasoning: which rows ruled out the other spots, step by step. The
  designer's example: "Row 4 eliminated the blue tug from spots 3 and 5. Row 5 eliminated it from spot 4, leaving only
  spot 2." Idea: a short and a detailed explanation, with buttons to switch.
- (Dec 27) A spyglass used when only the fleet was left ("Spyglass: the blue tug in spot 2, 1 to 1 fleets") told
  nothing new. Worth saying kindly in the review (it cost points and the fleet was already certain).
- Bug, fixed Dec 27: the orca swam backwards on the squid's lane (the squid swims tail first, so his lane is marked
  "facing left" while it goes right; she copied it). She now faces the way her lane goes (with a test).
- Bug, fixed Dec 27: her dorsal fin was hidden. The zipping fin's class (orca__fin) was the same as the dorsal fin's in
  her drawing, so its animation hid and moved the real one. Renamed (orca__zip).
- Fixed Dec 27: her splashes are crisp white drops with a ring, like the mockup, at the line where the far water meets
  the near water; her zipping fin has a pale edge at dusk and in Storm; she's drawn in front of the boats, so her leap
  passes in front of the pier boat.
- (Dec 27) "Ships should swim in front of the buoy": which ships? Answer (Dec 29): all of them, since every ship is
  pulling into the pier. If a ship would ever need to pass behind it for depth, nudge the buoy a few pixels up or down
  so the illusion holds.
  Checked Dec 29: already true in the code. The buoy is drawn before the fleet, the pier boat (sailing in too) and the
  whale's shove, so every ship passes in front of it, in both frames. Only the small gray next boat sits behind it, on
  purpose: it waits far out in the fog, and the buoy marks it. No change made.
- (Dec 27) On each row step, a suggested next row: Knuth's pick for the row after (from your clues so far), with a
  note saying what kind of guess it is, "try to guess the fleet" (it could be the fleet) or "look for more info" (it
  can't be, but it narrows the most). The math is already there: it's his pick for the next row.
- (Dec 27) The ship slots on the review boards could be a little lighter (seen in Storm), so the ships stand out.
- Fixed Dec 27: the orca's lone fin is far out, so it's drawn behind the pier boat; during her leap she's close, so
  she's drawn in front of the boats (HarborOrcaFin and HarborOrca, drawn at those two depths).
- (Dec 27, later, not a bug) Harbor tap notes: don't queue them. If someone taps a lot, let every note come up where
  it was tapped and fade on its own.
- (Dec 27) The treasure chest: tapping a treasure should say why it's earned (each has its line in
  rules/treasures.ts, "why"), and maybe which games brought it (the chest keeps them by game).
- (Dec 27) Practice, Open Sea, about 880 px wide: "overlap and squishy" near the top (the practice switches, the
  legend, the tray and the fog card). Which part? Asked. The fog card's line fits on one line there (checked).
- (Dec 27, question) Where are practice wins' animals kept? Answer: practice shows its animal just for fun and doesn't
  count it; the one thing it keeps is the sea urchin (a practice win far past the board's rows), under Rare
  sightings on the fleet page. Maybe worth saying so in Practice.
- Fixed Dec 27: in Practice, the rows of switches sat 2 px apart, so the "Each ship / Totals" track touched the Open
  Sea button above it (a dark overlap, easiest to see in Storm). The rows are 6 px apart now.
- (Dec 27, later) A little treasure chest in Practice: the practice animals you've seen so far, the ones you haven't
  yet grayed out. (Practice doesn't keep its animals today, so this needs them saved: which ones, not how many.)
  It reuses Training's treasure chest (screens/training/TreasureShelf.tsx): the same button, the same shelf layout and
  the same behavior; tapping an animal says what brought it, like "Sailfish: found in 6" (the score that sighted it).
- Bug, fixed Dec 27: the GitHub build failed (TS1294): BitReader in data/saveCodeBits.ts used a constructor
  parameter property, which the project's erasableSyntaxOnly setting doesn't allow. It's a plain field now. The
  local type check was missing that setting (and verbatimModuleSyntax), so it didn't catch it; it has both now.
- Bug, fixed Dec 27: the GitHub build failed in the CSS minifier (lightningcss: "Unknown at rule: @keyframes"): two
  @keyframes (tapNote, tapRing) sat inside the .harbor-scene rule. CSS nesting is fine everywhere else; only @keyframes
  can't nest in a style rule. They're at the top level of harbor-scene.css now, and tools/checks/css-check.py catches
  it from now on.
- (Dec 27) A welcome page for Training, shown the first 3 times, with a "Don't show this again" checkbox (Settings can
  turn it back on). Like WordleBot's: what this is (compare your guesses with 3 helpers); each helper with their
  picture and one sentence (Knuth: a mathematician who in the 1970s found a way to solve Mastermind in five guesses or
  fewer; the mapmaker; the ferry captain); how to step through the rows; what the glow, the dashed ring, the dimmed
  ships and the numbers mean; and the treasures you can find, with their pictures.
- (Dec 27) Next and Back are on every step, but at the bottom, so on a long board they're below the screen and easy
  to miss. Keep them in reach while keeping the step bar for jumping. The designer's pick (Dec 28): in the top bar,
  between the helper's name and the treasure chest (an easy reach, and the top bar already stays put). Just arrows
  (← →) at every size: the step bar right below already names the steps. Give them names for screen readers
  ("Back to Row 1", "Next: Row 3"). Earlier idea:
  right under the step bar, sticky as the page scrolls.
- (Dec 27, question answered, not a bug) A spot glowed gold after a single row (on another player's opener, the first
  ship yellow). Checked by brute force: one row can make a spot certain, e.g. four of one ship and a single, where
  the single gets a wrong-spot mark and so does the four: then the four's ship must sit in the single's spot. The math
  is exact (every fleet left agrees). What's missing is the why, so the glow needs its reasoning (see the "could
  have known" note): for example "Yellow is in the fleet but not in spots 2 to 5 (row 1), so it's in spot 1."
  The designer wants the glow to be clear the moment it appears; to settle in the clarity pass.
- (Dec 27) Overall: a lot of information; a clarity pass to explain everything better is coming.
- (Dec 27, plan) Walk through another player's game together, row by row (a screenshot of it), to see what each
  step says and where it needs to explain more. Someone else's game, so the review isn't shaped around one way of
  solving.

- Bug, fixed Dec 27 (found walking through another player's game): her game was saved before hints kept their row,
  and the review counted all her Lookouts and spyglasses as known before row 1. So row 1 showed only 3 fleets left and
  the yellow fisher certain in spot 1 (from a spyglass she used later), and Knuth's own game, given the same hints from
  the start, "needed 2". Older saves now count their hints only before the last row, the latest they could have come,
  so the review never claims something was known sooner than it was; the note says so on that row and on the
  Summary. Games played from today on keep each hint's row, so this only touches older games.
- (Dec 27, important) "Knuth, from your clues" should work like WordleBot: his board always copies your rows so far and
  adds his own next row. Row 1 step: your row 1, then his pick for row 2. Row 2 step: your rows 1 and 2, then his pick
  for row 3. So he keeps correcting to whatever you played, one row ahead. (Today his board shows, at each row, what
  he'd have played instead of you; his picks are already worked out, so this is mostly how the board is drawn.) His
  copied rows should look like yours (maybe softer), and his own pick stand out. Our solutions stays as it is: each of
  you start to finish. Goes with the "suggested next row" note.
  Decide then: once your rows leave only the fleet, his next row is the fleet at every later step. Suggested: stop at
  his first find, with a line like "Knuth would have found it on row 6" (as his board stops today).
- (Dec 27) The two bars (Our solutions, before Reveal guesses) aren't explained anywhere: add a key, or a heading over
  the first row. The gold one counts spots known, so it should be 5 blocks (one per spot), not a continuous bar; the
  other runs from thousands of fleets to one, so it stays a bar.
  The first bar reads backwards (seen in Storm, where it's lilac): it fills as you narrow, so many fleets left shows as
  almost empty. Either flip it (full when every fleet is possible, shrinking toward the find, like fog clearing) or
  label it as progress ("how close"). Settle in the mockup with the key.
- (Dec 27) "Reveal guesses" on Our solutions is easy to miss. Move it to the top: overlapping the top edge of the boards, between the
  heading card and the boards, or beside the heading, in a more noticeable (contrasting) style.
- (Dec 27) Under Knuth's next row, a line on why he plays it, measured against the row before: "Knuth keeps two ships
  in the same place, moves one to a different place, and tries two new ships. This lets him confirm that …". The
  first part can be worked out exactly (kept in place, moved, new). The "confirm that" part needs care: it could name
  what each answer would tell him (for example "if the fisher's anchor stays, it's in spot 1"), or the sure thing
  ("whatever the anchors say, no more than 9 fleets will be left"). Settle the wording with the walkthrough.
- (Dec 27) The marks are hard to read without a key (asked in Storm): the dashed ring ("surely in the fleet, spot
  still open") read as "not in this spot?" or "might be here". And in Storm the certain glow is moonlight blue, so it
  doesn't read as "gold = certain" the way the day look does; check that the key's words and pictures match each look.
- (Dec 27) The dashed ring marks a kind of ship, not a count: both fishers in a row get it when at least one fisher is
  surely in the fleet with its spot open. It read as "two yellows, one in the right spot, but which?". The knowledge
  already counts (at least N of each ship, read out to screen readers); show the count somewhere ("at least 2 fishers")
  and keep the per-spot reasoning for the explanation.
- (Dec 27) Knuth's board reads as if he threw away his own certainties: his row 3 had three glowing spots, and his row
  4 dropped them. Two causes: his row 4 answers your rows 1 to 3, not his row 3, so his row 3's certainties were never
  his to keep (the WordleBot-style board fixes this); and Knuth sometimes plays a row that can't be the fleet on
  purpose, to learn more, which looks like ignoring what's known even when it's right. That second case needs saying
  in words (the "why he plays it" line). No solution chosen yet.
- (Dec 27, idea) The designer's sticking point: knowing which ships, not where. Ideas to help, in the review and maybe
  as a game helper: (1) a per-spot grid (each spot, which ships can still go there, from the fleets left); (2) a tip
  that names the move: "compare two rows that differ in only a couple of spots: the change in right-spot anchors says
  whether the moved ships were right". Worked example from her noon game: rows 5 and 6 differ only in spots 3 and 4,
  and the anchors drop by 2, so both ships were right in row 5.
- (Dec 27) After Knuth would have found the fleet (from your clues), Comparing our guesses shows "—" for him on your
  later rows. Correct, but it reads as broken: say it instead. The designer's wording: "Already solved" (or similar,
  for example "Already solved on row 5"), in place of each dash.
- (Dec 27) A row that tells you nothing new scores skill 0 (her row 6: 2 fleets left before and after). True on the
  scale, but harsh to see; consider kinder words or a floor in how it's shown, and let the "could have known" line
  explain it ("Only 2 fleets fit; playing one of them would have had a 1 in 2 chance").
- (Dec 27, idea) Harbor: tapping the lighthouse opens the fleet page.
- (Dec 27, idea) Practice: ask Knuth to suggest your next row, with a short explainer. Its cost: leaning toward no
  animal sighting for that game (rather than points).
- (Dec 27, idea, later: "a day 3 item") A big explainer that shows how Knuth plays today's fleet: start with all 7,776
  fleets (a field of tiny dots is light enough for a page), then each row and what it cuts away, in plain groups ("no
  fleet with a yellow ship in spot 1 fits", "these five ships in any order are out"), highlighting a few interesting
  cases rather than every step. As the fleets drop to 6 or 3, show the ones left and ask: will he guess one of them,
  or something else that narrows better? Then the same for the other two helpers.
- (Dec 28, later) Baby turtle: he looks like he's struggling the whole time. Give his swim a rest beat: his legs stop,
  his head dips a little, he glides slowly a short way, then his head comes back up and he paddles on as usual.
- (Dec 28, later) Pufferfish: his entry is so slow that at first it looks like there's no animal of the day. Bring him
  in faster, then let him slow to his usual pace once he's in view.
- (Dec 28, example for the "why he plays it" line) Her Dec 28 Open Sea, row 2: Knuth plays three yellow fishers, a
  red mailboat and one new ship (a green schooner). She'd love him to explain it: how a row like that splits the
  fleets left (here, 1,384 down to 122) better than other rows, for example what three of one ship tells you about
  how many fishers there are, and why one new ship rather than none or two.
  Same game, row 3, a clear teaching pair: from the same clues (your rows 1 and 2), her row 3 left 78 fleets and pinned
  no fisher, while Knuth's row 3 left 8 and pinned two fishers in their spots (2 and 3). The line should say what his
  row did that hers didn't: which ships he moved or kept, and how that pinned the fishers.
  Row 4 shows the board's confusion: his row 3 says 8 and his row 4 says 8, which read as "he played and nothing
  changed". They're different 8s: his row 4 answers your rows 1 to 3 (78 fleets), so it took 78 down to 8 (hers took
  78 to 60), on purpose with two ships already ruled out (it can't be the fleet). The WordleBot-style board, and
  naming that kind of row ("a row to learn more, not to win"), would both clear it up.
- (Dec 28) Review: tap any row on your board to go to that row's step (row 1 to row 6 and back).
- (Dec 28, idea) Open Sea: carry down the ships you're sure of, the way the Bay carries rows. Maybe only ships you've
  marked "here" with a note flag carry into the next row. It must be obvious why they're there (so it doesn't look like
  a glitch: for example the note flag shows on the carried ship), and easy to undo when you change your mind: placing
  another ship over it, or one tap, never anything finicky. Check how the Bay's carry setting works first and reuse it.
  Placing another ship over a carried one also ends the carry: it stops carrying down from then on, until you mark a
  ship "here" again.
- Bug, fixed Dec 28: a ship in a spot already known to hold a different ship still got the dashed "surely in the
  fleet, spot open" ring (her row 8: the coral yacht in spot 5, when spot 5 was known to be the tug). The ring now only
  goes on ships in spots that are still open (with a test). Such a ship gets no mark for now; a "wrong here" mark could
  come with the key.
- Keep: Lookout taking a ruled-out ship off the row being built felt good in play. Don't lose it in later changes.
- Dec 28 noon (lost in 10, with Lookout and 2 free spyglasses): good example game for Training. Look at where rows 6 to 10 stalled.
- Key (Training marks): say plainly that no mark means "not known yet", not "wrong". A dashed ring only goes on ships that are certainly in the fleet.
- Orca in the sightings on the Fleet View: today the orca only appears in the harbor and isn't in the sightings list (rules/sightings.ts). Add it with its own card and art, and decide what counts as seeing her (the leap, or the fin too).

### Order after review mode (agreed Dec 29)
1. Training, smaller items; treasures and sightings; harbor (including ships in front of the buoy).
2. Knuth: the WordleBot-style board, the key, the welcome page, the clarity pass.
3. Bigger ideas, later.

- Done Dec 29 (step 1, Training's smaller items): arrows in the step bar, tap a row, hint slots with a pop-up (review
  boards and the finished board), the Summary's Hints line (hints don't change skill), Knuth's board lined up with yours
  plus his next row, "Already solved", "No new info", lighter Storm slots, Reveal guesses at the top, Review with Knuth
  on the finished board. See docs/TRAINING-PLAN.md, "The smaller items".
- Open question from building it: on a row step, Comparing our guesses still compares your row with what Knuth would
  have played on that same row, but his board now shows his next row instead, so the row his numbers describe isn't on
  the board. Options: show his same-row pick in the Compare card, or compare against his next row.
- Dec 29 evening, answer to the open question above: on row steps show only your numbers (drop Comparing our
  guesses there; Knuth restarts from your clues each row, so per-row comparisons mislead). Our solutions: no hiding,
  both games show their ships; the bars move to their own "race to the fleet" card (fleets left, spots locked in).
  Mockup: docs/mockups/training-solutions-open.html. Built Dec 29; the Summary keeps Knuth's numbers.
- Done Dec 29: the orca in Your fleet's Rare sightings (after the buttercup urchin), total count only, no results-page
  card (wins go to the harbor). Saved when she comes to the harbor (api.sightOrca, once a game). Her black parts now
  carry the light edge at dusk and in Storm everywhere she's drawn, harbor included.
- Done Dec 29: the chest says why (docs/mockups/chest-why.html). Each treasure on the shelf can be picked; the box
  under it says what it's for and which games found it (newest first, five named, then "and N more"), or how to find
  one. The chest opens on the first treasure found. The old "Review an Open Sea game to find more" line is gone.
- Idea (Dec 29): make the early "Look: Poster" mockup a real look, beside Light, Dark and Storm. Travel-poster style:
  a chunky display title, a peach sunset sky with the lighthouse and ships on the horizon, a teal sea board, and a
  wooden tray with a gold "Ring it in" bar. Source: the designer's early design artifact (LookPoster.dc.html).
  Works with the look system (data-look + theme.css tokens); the title font and the wood would be the new pieces.
  Keep from it: "Ring it in" as the log button's words in this look (with a bell), the little red-and-white buoys as
  the feedback marks, its warm colors, and the big header with the lighthouse.
- Done Dec 29: the practice chest (docs/mockups/practice-chest.html). A chest under Practice's switches ("4 of 25");
  its shelf shows the Bay's and the Open Sea's practice animals in their practice colors, the ones not found greyed,
  with a box at the top: "Sailfish: found in 6. Open Sea practice, first on Dec 27." or the score that brings one (the
  urchins stay a mystery). Each animal once; saved on every practice win from now on (practice kept nothing before).
- Done Dec 29: the baby turtle rests. A 4.2 s cycle: six strokes with his bob, then his flippers stop swept back, his
  head dips and he glides, drifting back a little as he slows, then paddles on (styles/animations.css).
- Done Dec 29: the pufferfish comes in quicker, then eases to his usual pace (a timing curve on his swim only). Wide
  harbor: 4 s after he sets off he's about 86 px into view (was about 20).
- Done Dec 29: harbor tap notes no longer queue. Each tap opens its note at once, beside any still showing, and each
  fades on its own; tapping the same thing again moves its note; up to 4 at once (a fifth closes the oldest).
- Done Dec 29: the lighthouse leads to Your fleet. Its note keeps its line and gets a "See your fleet" button, like the
  diver's "Take a deep dive", so tapping around the harbor (and the first-visit tips) never jumps away by surprise.
- Done Dec 29: Training's welcome card and the marks key (docs/mockups/training-welcome-key.html). The card opens the
  first 3 times Training opens (prefs.trainingWelcome counts them), with the helpers, the treasures, the key, and
  "Don't show this again"; Settings has a switch to bring it back. The key also sits under the boards on row steps,
  closed, as "What the marks mean". Wording: glowing = "from the clues so far, this spot is now known"; dashed =
  "reading the anchors so far, you could work out that this kind of ship is in the fleet, but not yet where".
- Bug, fixed Dec 29: the GitHub build failed (TS2339: 'orca' does not exist on a loss's cast, in useHarborCast). The
  local type check missed it because React's types aren't installed there, so values from hooks were untyped. The
  local check now uses typed stand-ins for the hooks; with them it catches this exact error.
- Fixed Dec 29 (evening): the pier boat, sailing in or lapping out and back, passed in front of the beluga. It's now
  drawn before every animal (after the fleet, the shore and the cup), so animals always swim in front of it. The
  orca's lone fin stays behind it; the dolphins and the orca's leap stay in front.
- Done Dec 29 (evening): a row that finds nothing (no anchors) greys its ships in the tray, still playable, like a ✕
  flag does; a long press brings one back. Any row, not only row 1 (the same logic holds). The greyed ships read out as
  "greyed out, still playable" (was "marked out by you", which also covered flag-greyed ones). Lookout's ruled-out
  ships stay unplayable, as before (they were paid for).
- Done Dec 29 (evening): the starfish or sand dollar resting on the sand does its card's move now and then (the
  starfish's arms curl and uncurl, the sand dollar turns round and back): one move, then a random rest of 1 to 10
  seconds (HarborAnimals.tsx: ShoreResident). Still with reduced motion.
- Done Dec 29 (evening): on a row step, your next row (dimmed) shows its fleets left, to set beside the helper's next
  row; rows after it still wait. The resting starfish and sand dollar now rest 1 to 5 seconds between moves.
- (Dec 29, clarity pass) The glow only marks a ship sitting in its known spot. A known spot holding the wrong ship has
  no mark, so "the red mailboat had to be in spot 3" (her noon row 4: tug in spot 3, mailboat in 4) read as a
  contradiction with the glowing tug (spot 5, correct). Idea: on a known spot with the wrong ship, a small faint ghost
  of the ship that belongs there. Mock up first.
- (Dec 29, notes) Training's welcome card order: the general description and helpers first, then "What the marks
  mean", then the treasures at the bottom (they're the least important of the three). Today the treasures come
  before the key (WelcomeCard.tsx).
- (Dec 29, notes) The treasure chest button should call out what's new: either show this game's finds on the button
  (and the totals once opened), or mark it when there's something new to look at (a small "new" dot or "+1", and the
  new treasure highlighted on the shelf). Mock up the options.
- (Dec 29, idea, the designer's vision for the treasures) A pearl and a coral for each helper: beat Knuth / Steady /
  Explorer for that helper's pearl, tie for their coral (3 pearls, 3 corals; conch and sea glass stay one each). Each
  pearl's color nods to its helper: Knuth a classic white pearl with a steel-blue sheen, Explorer a black pearl
  (Tahitian, with a peacock-green sheen), Steady a pink pearl (stronger than real ones, leaning coral). Two new coral
  drawings beside today's, from her reference screenshot of coral kinds (ask her to send it again). Needs: each
  helper's own game played for the treasures (the worker already plays all three), new treasure kinds in the chest's
  save and check (old pearls and corals count as Knuth's), the shelf at 8, the welcome card and the end card's badges.
  Mock up the drawings first.
- Decided Dec 29: the helper treasures, ready to build (docs/mockups/helper-treasures.html, option B; helper-cues.html).
  Pearls: Knuth white with a steel-blue sheen in today's purple clam; Steady pink in a gray clam; Explorer gray-purple
  in a pink clam. Corals: Knuth today's branching coral; Steady a red pom-pom coral in his exact red; Explorer a teal
  bubble coral. Cues on the helpers: Knuth's antenna light purple and his ears the coral's steel; Steady's cap band
  pink; Explorer's hat teal.

- Done Dec 29: each helper has their own pearl and coral (white, pink, black pearls; branching, pom-pom, bubble corals), measured against that helper's own game, and the helper color cues. Old saves keep 'pearl' and 'coral' as Knuth's.

- Idea: a mantis shrimp. A bright, rainbow-colored creature, maybe a rare sighting or a treasure. Fits a game about telling colors apart: mantis shrimp see far more colors than people do.

- Starfish and sand dollar move around: after each won game they settle in a new spot on the sand and stay there until the next win. Pick the spot from a short list of safe sand spots (clear of the pier, boats and other animals), chosen by the date of the latest win, so it's the same on every reload and needs nothing saved. Keep the two from landing on the same spot. The first time the harbor opens after a win, they crawl or roll from the last win's spot to the new one. Both spots come from win dates (the one before is in the game history), so this needs nothing saved either. After that, they rest in the new spot.

- Clarity pass: when Possible fleets left is already 1 and the row played isn't that fleet, say in plain English why it couldn't be. Name the earlier row and the clue it breaks, e.g. "Row 3's anchors mean a green schooner can't be in spot 2." Helps spot a wrong assumption (like being sure a ship was in a spot) when stuck at 1 for several rows.
- Done Dec 30: the Lookout skips ships a no-match row already ruled out (and says nothing is left when none are). A ● flag fills its empty spot in the row being built after a short pause (Settings: "Right-spot flags fill your row"). The flag turns steel blue when that spot gets another ship, and stays steel once such a row is logged, until the flag is cycled off and back on. ● flags still up also fill each new row (decided Dec 30); a steel flag doesn't, and taking a flag down stops it but leaves placed ships.

- Done Dec 30: skill counts finding the fleet as 0 left, so with one fleet left, playing it scores 99 and any other row 0 (before, every row scored 99 there).
- Maybe: Lookout lines in Your stats when fleets were already down to 1 ("1 to 1 fleets") could say the Lookout told nothing new.

- Built Dec 30 on the poster-look branch: a Poster look in Settings (beside Light, Dusk, Storm). Peach sunset bands over a teal sea, cream cards in harbor ink, a wooden tray, a honey "Ring it in" button with a bell, and a slab title in capitals (Rockwell, on Apple devices). Still to come for it: the red-and-cream buoys as the feedback marks, the sunset drawing with the lighthouse and its beam, a bundled slab font so every device matches, How to play saying "Ring it in" in this look, and a check of the harbor scene, Training and the dialogs in it. Save codes carry it as Light (two bits for the look).
- Poster look, first feedback (Dec 30): "amazing for a first pass." To polish: the top bar (title, date and icons over the sunset need finesse), and the buttons still in the daytime look (the picked mode pill's pale blue, Replay and other outlined buttons, the Up next card's blue). Give them the poster's cream, honey and ink.
- Poster look: the sunset lacks cohesion (flat bands that cut through the switches). Plan to mock up first: one drawn sunset SVG in layers (sky bands, sun, clouds, the striped lighthouse with its beam, the sea's edge), as one header band behind the top bar and the switches, ending where they end. It fills any width by cropping its sides (preserveAspectRatio "xMidYMax slice"), with the lighthouse pinned to one side so it never gets cut. Options to compare in the mockup: that one scene, two drawings (phone and wide) swapped by screen width, and a gentle parallax on scroll (off with reduced motion).
- Done Dec 30 (Poster): a smooth sunset with a low sun sinking at the horizon in place of the flat bands; the date in bold spaced capitals; the chosen Bay in cream with a honey rim, the Open Sea in deep teal, and the switches on a cream track. The drawn sunset scene (lighthouse, beam, clouds) is still the next step.
- Mockup Dec 30: docs/mockups/poster-sunset.html (and .png). The drawn sunset as its own band under the switches: sky glow, a sun half-sunk at the left, clouds, the sea's wavy edge, the striped lighthouse pinned at the right with a slowly sweeping beam, and a random streak-fleet boat bobbing near it (a peek at boats still to come; the designer's idea). Parallax sample in the HTML. Waiting on the designer's pick.
- Done Dec 30 (Poster): the drawn sunset scene in the game (screens/game/PosterScene.tsx), from docs/mockups/poster-sunset.html with the designer's changes: the boat out in open water between the sun and the lighthouse, sitting in the waves; the lamp room is warm glass and the beam starts at its center; parallax on scroll (the boat drifts toward the lighthouse). The visitor is a streak-fleet boat in one of its four looks, a new one each day, working through every boat in every look in a shuffled order before any repeats (rules/posterBoat.ts), so players discover the fleet without reading about it. Still to come: the buoys as the feedback marks; maybe tapping the visitor to learn its name.

## Next time (set Dec 30)
- Poster look: the red-and-cream buoys as the feedback marks (from the poster mockup), in place of the anchors in this look.
- Poster look: tap the visiting boat to see its name (and how it's earned), like the harbor scene's tap notes. (Now the header boat opens Your fleet; this would be for the sunset one.)
- Boats: the paper boat's second-year Open Sea look is missing the lattice pattern the other second-year looks have. Add it.
- Right-spot flags: a longer pause before the ● flag fills its spot (try 1.5–2 seconds, up from 0.9). And if the next tap on that same flag turns it to ○ (somewhere else), take back the ship the flag placed, as long as it's still the one the flag put there and nothing else in the row changed since. Possible: remember which spot each flag filled, and undo only that fill.
- Next time: Poster look, the Harbor log's buttons are still in the daytime look (the All / Unsolved pills, This week, the week arrows and the week label). Give them the poster's cream, honey and ink.
- Mockup Dec 30: docs/mockups/header-visitor.png. The daily visiting boat (rules/posterBoat.ts) in the regular looks' header, so every player can discover the fleet: A beside the title, B sailing a little wave under the title (needs to move clear of the date), C next to the lighthouse icon. Shown in Light and Storm, phone and iPad. Waiting on the designer's pick.
- Done Dec 30: the top bar's right side is now the day's visiting boat (opens Your fleet; a different streak-fleet boat each day, rules/posterBoat.ts) and the lighthouse (opens Settings, now a screen of its own: screens/settings/SettingsScreen.tsx, with the same cards; Settings is no longer on Your fleet). Keep playing's "Your fleet" button now shows a sailboat. Fits phones down to 360 wide in every look; the Poster title still runs about 11px over on a 320-wide phone. Later: Settings could get its own headers and sections (the save codes might move there too).
- Done Dec 31: every boat now reads as sailing right (checked all 29). Fixed the outrigger (sail behind the mast), the raft (flag behind the mast) and the galleon (mirrored: tall castle at the back, flags streaming back like the pirate ship's, sails still bulging forward; its treasure spill is mirrored to match, so the chest slides off the new stern on the left). Left as they are: the gondola, fisher and junk, whose ends look alike.

## Rewards change (decided Dec 31, to build in a fresh session; update docs/REWARDS-PLAN.md)
- Two ladders that don't wait on each other.
- Streak boats, earned only by a streak, whenever it happens (no 60-day window): Kayak 2 days in a row, Rowboat 3, Canoe 7, Raft 10, Gondola 14, Outrigger 21. Each is owned once in the harbor: one look, not a Bay and an Open Sea look, and no second-year look (to confirm when building). A streak counts days, either game.
- After the Golden galleon, the streak boats open up again for a second round (in which look, e.g. their gold look, to decide when building).
- Win boats, earned only by daily wins: Paper boat (first win), then the Houseboat (no longer a streak boat), Catamaran, Ferry and on to the Golden galleon. Their win counts to settle when building.
- One boat sails in per win: if a streak boat and a win boat are due the same day, the streak boat comes now (it celebrates today's streak) and the win boat with the next daily win ("Another boat is on its way"), since its win count is still met the next day.
- Streak repairs keep coming until every streak boat is won; then the unused ones are exchanged (as today: each becomes a golden spyglass).
- Players keep every boat they already have; this only changes how the rest are earned.
- Knock-on: the Poster sunset / top bar visitor list (rules/posterBoat.ts) should show streak boats in their one look only.

## Trainer mode for Practice (idea, Jan 1; plan and mockup before building)
- Update Jan 1: called Mentor mode (regular Practice stays as it is, unnamed). Mockup: docs/mockups/mentor-mode.html (.png).
- Decided Jan 1 (after the mockup): the Mentor on/off button goes in the tray's tools, next to the Lookout, in both layouts. The tray never moves. With Mentor on, when a game starts the Practice setup (Play, Make your own, Spots) rolls up and the Mentor panel rolls down in its place (the same on phone and iPad; on the iPad the panel spreads out in one row). A small "Game setup" link on the panel brings the setup back mid-game. When the game ends the setup rolls back down and the panel hides; the fleets-left numbers and marks stay on the finished board. Regular Practice (Mentor off) stays as it is. If the panel is taller than the setup on a phone, the board slides down with a clear, deliberate animation as the panel unrolls, and slides back up before the setup returns, so the move always looks intentional (instant with reduced motion).
- Decided Jan 1 (mockup v2): the panel keeps the two helper buttons always in view; the four switches tuck behind a small "Options" that pops open over row 1 and hides again when done (or scroll inside the panel), so the panel fits the setup's height. Board movement: a short, deliberate slide when switching between game boards (Bay, Open Sea, Practice) or when the Mentor panel opens or closes; no animation when going to other screens (Your fleet, Harbor log, Settings), which just appear. Mockups are sketches: build from the real app's components and layout, not the mockup's look. On the iPad/desktop tray, the tools row (•••, Lookout, Mentor, and the spyglass when there is one) spreads out with space between. The marks show on logged rows only (from the clues so far, updating on every logged row as new clues come in); the row being built shows only the preview line. A panel drops down under the ship tray with two recommend buttons, each with its helper's face: Steady ("could be the fleet": a fleet that still fits every clue) and Knuth ("narrows it most"). Below them, the switches (fleets left, the three marks). Choices are remembered for next time, with a "Reset to defaults" link.
- A Trainer switch in Practice. Trainer games bring no animal, no chest find and no sightings.
- Possible fleets left (on by default, can be turned off): after each logged row, how many fleets still fit. While the row being built is complete but not logged: whether it could still be the fleet, and how far it would narrow things (on average, and at worst), since the exact count depends on the anchors it gets. Totals first; per-spot anchors too if the counting is cheap.
- Recommend next row (a button in the tray): a helper's pick for the next row, with the fleets it could leave. Helper to pick: Steady by default (its rule is one a person can follow: play a fleet that still fits every clue), with Knuth and Explorer to choose from.
- Marks on the board, like Training's review, each with its own switch: a spot known for sure, a ship known to be in the fleet (spot not known yet), a ship ruled out.

## Mentor: explain the marks to players (idea, Jan 1; built Jan 1 as the Marks key and a tap on a finished board, see MENTOR-PLAN.md phase 2b; the how-to and Training parts are still to do)
- Tap a marked ship on a logged row (Mentor on) to get a short "why" in plain words. For example:
  - Gold: "Known: every fleet that still fits has this ship in this spot."
  - Dashed ring: "In the fleet, and it could be in this spot."
  - Dashed ring, greyed: "In the fleet, but not in this spot. It goes somewhere else."
  - Faded: "Not in the fleet." / "Every one of these is already found in other spots."
  - The count badge: "The fleet has exactly N of this ship." / "?: how many isn't known yet."
- Add a line: "As you play each row, you may learn more about earlier rows, so their marks can change."
- Also add the marks and this line to the how-to (NotesDialog Help, planned for Mentor phase 3) and to Training's "What the marks mean".
- Check how it works with the existing note-flag tap on finished rows (tap raises a note flag today); maybe the why shows with the flag pop-up, or a long press.
