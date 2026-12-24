// ?manual (Karo, Dec 24): every test address on one page, each a link that opens in a new tab, so the game you're
// in isn't disturbed. Works anywhere. The full story of each add-on is in docs/TESTING.md: keep the two in step.
export type ManualLink = { add: string; what: string };
export type ManualGroup = { title: string; where: 'anywhere' | 'dev'; links: ManualLink[] };

// How it all works, written so it still makes sense years from now (Karo, Dec 24).
export const MANUAL_NOTES: string[] = [
  "Your real game is never touched. The harbor plays and ?answer= play in a separate, throwaway save ('fog-trial' in the browser's storage); your real one ('fog') stays exactly as it was.",
  "What happens to today's game with ?harbor-plays: each time the page loads, your real save is copied into the throwaway one (boats, sightings, cups, streak), and in that copy only, the chosen board is cleared and filled with test rows. So the harbor shows everything you've really earned, plus whatever the test adds.",
  'Refreshing with the add-on still in the address starts a new test run from a fresh copy. To get your real game back, take the add-on out of the address: it will be just as you left it, played or not.',
  "Where the copy starts (&start=, kept in the address, so every retest starts the same way): real (the default, your real save), fresh (an empty save, a brand-new player), seed-30 (an empty save with the last 30 days solved in both games; any number), or real+seed-10 (your real save plus the last 10 days solved, where you hadn't really played them). Seeded days are random wins, 1 to the most guesses, no hints.",
  'The "Testing · not saved" ribbon at the top means you\'re in the throwaway save. It also says which board was filled and which play. No ribbon: you\'re in your real game.',
  'Which board: the Bay unless &game=sea; the noon fleet once it has opened (noon), unless &fleet=morning or &fleet=noon. ?answer= picks the morning fleets only.',
  'An albatross (every right ship, each in a wrong spot) is impossible when one ship fills more than half the fleet. Then a note says so and gives the exact add-on to use instead, like &fleet=morning&answer=YPRG.',
  "The links marked localhost only work on your computer's dev server (npm run dev); on the live site they're quietly ignored.",
  'The code: src/dev/harborPlays.ts (the plays), src/dev/flags.ts (?answer=), src/dev/devUrl.ts (the dev-server add-ons), and this list is src/dev/manual.ts. The full write-up is docs/TESTING.md: keep the two in step.',
];

export const MANUAL: ManualGroup[] = [
  {
    title: "Harbor plays: today's live board, one tap from the moment", where: 'anywhere', links: [
      { add: '?harbor-plays=loss', what: 'Bay: the last row is a miss. Then Keep trying, Reveal, the ghost ship.' },
      { add: '?harbor-plays=walrus', what: 'Bay: the last row is the win (a walrus).' },
      { add: '?harbor-plays=albatross', what: 'Bay: row 2 is an albatross.' },
      { add: '?harbor-plays=lobster', what: 'Bay: row 1 is an albatross, so a red lobster.' },
      { add: '?harbor-plays=no-match', what: 'Bay: row 1 is no match, so the plane flies.' },
      { add: '?harbor-plays=loss&game=sea', what: 'The same on the Open Sea (any play works with &game=sea).' },
      { add: '?harbor-plays=lobster&game=sea', what: 'Open Sea: a blue lobster.' },
      { add: '?harbor-plays=walrus&fleet=morning', what: 'The morning fleet (&fleet=noon for the noon one).' },
      { add: '?harbor-plays=walrus&start=fresh', what: 'From an empty save: what a brand-new player sees.' },
      { add: '?harbor-plays=walrus&start=seed-30', what: 'From 30 days solved in both games (any number).' },
      { add: '?harbor-plays=walrus&start=seed-364', what: "From 364 days solved: the win is the year's cup." },
      { add: '?harbor-plays=loss&start=real+seed-10', what: 'Your real save plus 10 more days solved.' },
      { add: '?harbor-plays=albatross&fleet=morning&answer=YPRG', what: 'An albatross on a fleet you pick, when today\'s can\'t have one.' },
    ],
  },
  {
    title: 'Pick the fleet yourself (never saved)', where: 'anywhere', links: [
      { add: '?answer=YPRG', what: "Today's Bay fleet: Yellow, Purple, Red, Green." },
      { add: '?answer=YPRG,GGPYR', what: 'Both morning fleets.' },
    ],
  },
  {
    title: 'Harbor previews (only draws)', where: 'anywhere', links: [
      { add: '?harbor=whale,crab,canoe', what: 'A whale, a crab and the canoe, in both frames.' },
      { add: '?harbor=octopus&next=catamaran&to-go=27', what: 'The next boat and its buoy.' },
      { add: '?harbor=manta,nautilus&visitor=seadragon', what: 'A visitor, with the nautilus trailing it.' },
      { add: '?harbor=whale&cup&year-win', what: "The year's cup rising, the biplane." },
      { add: '?harbor=whale&cup&year=2&game=sea', what: 'The gold cup full of treasure, resting.' },
      { add: '?harbor-win&kitchen-sink', what: 'Every rare sighting at once.' },
      { add: '?harbor-win=old', what: 'The old win screen, for comparing.' },
    ],
  },
  {
    title: "On your computer's dev server only", where: 'dev', links: [
      { add: '?test', what: 'A test game: every answer is all junks.' },
      { add: '?test&fresh', what: 'A test game from an empty save.' },
      { add: '?test&fresh&seed=30', what: '30 days solved: a month of boats.' },
      { add: '?test&fresh&seed=364&mode=easy', what: 'Win today for the year\'s silver cup.' },
      { add: '?test&add-rare=all', what: 'Every rare sighting.' },
      { add: '?test&add-rare=sea-urchin,coral-urchin', what: 'The two sea urchins.' },
      { add: '?test&plane', what: 'The no-match plane on every no-match first guess.' },
      { add: '?restart-today=all', what: "Play today's games again (real data)." },
    ],
  },
];

export const manualAsked = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('manual');
