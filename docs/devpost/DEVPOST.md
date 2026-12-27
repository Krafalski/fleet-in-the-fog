# Fleet in the Fog: Devpost submission text

Paste each section into the matching Devpost field. Devpost's own field names say "we"; the text under them is all "I". Lines in [brackets] are for you to fill in.

---

## Tagline (one line)

A daily code-breaking puzzle at sea: help a hidden fleet through the fog, and grow a harbor of boats and sea creatures as you play.

---

## Inspiration

My favorite game as a kid was a classic code-breaking board game, and I never had anyone to play it with. Ten years ago, when I was learning to code, it was the first game I ever built. Fleet in the Fog is that game grown up: something you can play every day, on your phone, alongside everyone else on Reddit.

I wanted it to feel cozy rather than competitive: a fleet is crossing the infamous Foggy Harbor, and you're the one helping the ships through safely. I also didn't want a streak game that punishes people for having a life, so streaks can be repaired, and the rewards keep a steady rhythm instead of making you wait longer and longer.

I'd also been curious what it would be like to build a whole project with Claude, and how far I could take it. This hackathon was my chance to find out.

## What it does

Every day a new fleet sails in, hidden in fog. You name each ship and its place in the line, and the marks from each guess help you close in on the answer.

- **Two daily games.** The **Bay** (4 ships, 6 guesses) puts an anchor under each ship, so it's friendly for new players. The **Open Sea** (5 ships, 10 guesses) shows the same marks only as totals at the end of the row, which makes it a real puzzle.
- **Score = guesses + hints.** A **Lookout** rules out a ship (+1). A **Spyglass**, Open Sea only, finds a ship in its right spot (+2, or free with a golden Spyglass).
- **Animal sightings.** Every win brings a sea creature based on your score, from the seahorse up to the whale for a perfect first guess.
- **A harbor that grows.** Streak boats sail in as you keep playing, from a paper boat on day one to tall ships, with new colors in later years.
- **Rare sightings.** Hidden surprises turn up when something special happens in a game, like guessing every ship right but every spot wrong. A biplane even tows a "No match" banner across the board when a first guess misses completely.
- **Kind streaks.** Every month of play earns a rescue dolphin that can mend a broken streak.
- **Harbor log** to play any past day, **Practice** with random fleets that never count, and a **spoiler-free result** to share in the comments.

## How I built it (Devpost field: "How we built it")

- **Devvit Web** with a **React + TypeScript + Vite** client, and a server that saves each player's games, streaks and fleet in **Redis**, so progress follows you between devices.
- I built the whole game as a plain web app first, so I could play-test the rules with friends and family before learning Devvit. Then I ported it, keeping all the game files identical and swapping only the save layer for Reddit's server.
- Every boat, creature, icon and the fog itself is a hand-tuned SVG drawn in code. There are no image files in the game.
- I built it with Claude (Anthropic) as my coding and drawing partner: Claude wrote code and SVG art to my direction, while I made every design decision, play-tested, and checked every change on real phones. It turned out I could take it a lot further than I expected.

## Challenges I ran into (Devpost field: "Challenges we ran into")

- **Making the Open Sea fair but hard.** Early testers found the totals confusing, so the marks went through several rounds (dots, then anchors, then the clear key you see now), and Practice lets you switch between both styles to learn.
- **Phones first.** I trusted my friends to give me honest feedback, but when I played on my own phone close to the deadline, I found a lot that needed updating. Most players will be on mobile, so I reworked the whole phone layout: a fixed ship tray where your thumbs already are, the fog lined up exactly over the board, and nothing on screen jumping between turns or modes. When I sent my friends the update, they liked it a lot better.
- **Learning Devvit** as a first-time Reddit developer, and moving saves from the browser to the server without losing anyone's progress.
- **Browser quirks,** like Safari dropping SVG drawings that had layered filters.

## Accomplishments I'm proud of (Devpost field: "Accomplishments that we're proud of")

- It feels like a finished game: day and dusk looks, smooth transitions, and a top bar that stays put on every screen.
- Wording that's kind and positive throughout, play-tested with friends and family (testers liked it best on their phones).
- It's accessible: keyboard play, screen-reader labels on every ship and mark, and calmer motion for people who ask for it.
- A fleet of over 20 boats and a ladder of sea creatures, all drawn for this game.

## What I learned (Devpost field: "What we learned")

- How to build and ship a Devvit Web app, from the server to Redis to the review process.
- That small layout jumps matter more than big features: steadiness is what makes a game feel polished.
- Playtesting with people who aren't puzzle fans is the fastest way to find what's unclear.

## What's next for Fleet in the Fog

Mostly, I want a community to play it first and see what people enjoy, then build from there. A couple of ideas already waiting:

- More ways to make it yours: color themes, and sailing with the boats you've won instead of the starter fleet.
- A tablet layout as friendly as the phone one.

---

## Built with

devvit, reddit, react, typescript, vite, redis, svg, css

## Links

- App listing: [developer.reddit.com link]
- Demo subreddit and post: [r/… link to the public post running the game]
- Video: [to come]
