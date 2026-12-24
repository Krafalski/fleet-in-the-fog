// Test switches: ?test, ?answer=, ?plane, ?flags=double, and the dev bar. Only active in a test place
// (localhost and TEST_HOSTS), except ?answer=, which is safe anywhere (it never saves).

// ---------- test game ----------
// Add ?test to the address to play a test game: the board turns burgundy and every answer is all junks.
//     localhost:5173/?test
// Test games are saved separately, so they never mix with real ones.
// More address add-ons (seeding streaks and so on) are in docs/TESTING.md and src/devUrl.ts.

// ?test and the other add-ons only work where the page is served from one of these places.
// Anywhere else (your live site, Reddit) they are ignored and the real game runs.
export const TEST_HOSTS = [
  'localhost',   // npm run dev, any port (localhost:5173 and so on)
  '127.0.0.1',   // the same thing by number
  'DEVVIT_TEST_HOST_GOES_HERE', // placeholder: put the host name of your Devvit playtest here once you know it
];

// The host name is the part of the address before the port: 'localhost' in 'localhost:5173'.
// There is no window when the tests run (npm run test), so tests always get the real game.
export const inTestPlace = typeof window !== 'undefined' && TEST_HOSTS.includes(window.location.hostname);
// The add-ons after the ? in the address, e.g. ?test&seed=30. Empty outside a test place.
export const urlParams = new URLSearchParams(inTestPlace ? window.location.search : '');

// Note flags on finished rows: one tap moves to the next flag, or (?flags=double while testing) a double tap does.
// Pick one after testing and delete the other.
export const FLAG_TAP: 'single' | 'double' = urlParams.get('flags') === 'double' ? 'double' : 'single';

// Dev tools (the Reset bar at the top) show only on your own computer's dev server:
// localhost or 127.0.0.1 on a port starting with 5, like localhost:5173. Never on Reddit.
export const devTools = typeof window !== 'undefined'
  && ['localhost', '127.0.0.1'].includes(window.location.hostname)
  && window.location.port.startsWith('5');

// ---------- answer trial ----------
// ?answer=YPRG picks today's fleet yourself, to try sightings (albatross, lobsters, the plane) on a real phone.
// Works on any address, but nothing is ever kept: a trial game plays in its own save that is wiped on every
// page load, so your real games, streak and sightings never change. A "Testing · not saved" ribbon shows the whole time.
//   ?answer=YPRG          Bay (4 letters)        ?answer=GGPYR      Open Sea (5 letters)
//   ?answer=YPRG,GGPYR    both
// Letters: Y yellow fisher, P purple junk, R red mailboat, G green schooner, B blue tug, C coral yacht.
// On Reddit the server picks the fleet and players can't add to the address, so this never runs there.
const TRIAL_LETTERS = 'YPRGBC';
function readTrial(text: string | null): { easy?: number[]; hard?: number[] } | null {
  if (!text) return null;
  const out: { easy?: number[]; hard?: number[] } = {};
  for (const part of text.toUpperCase().split(/[,\s]+/)) {
    const code = [...part].map((letter) => TRIAL_LETTERS.indexOf(letter));
    if (code.length === 0 || code.includes(-1)) continue;
    if (code.length === 4) out.easy = code;
    else if (code.length === 5) out.hard = code;
  }
  return out.easy || out.hard ? out : null;
}
export const trialAnswers = typeof window === 'undefined' ? null : readTrial(new URLSearchParams(window.location.search).get('answer'));
// ?harbor-plays=… (dev/harborPlays.ts) plays in the same throwaway save, starting from a copy of the real one.
const harborPlaysAsked = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('harbor-plays');
export const answerTrial = trialAnswers !== null || harborPlaysAsked;

// What the rest of the app reads: true when the address has ?test (in a test place only).
export const testGame = urlParams.has('test');

// ?plane (or ?plane=true) while testing: the "No match" banner plane flies on every no-match first guess,
// ignoring the 3-flight limit, and those flights aren't counted.
export const alwaysPlane = urlParams.has('plane');

// ---------- the harbor win screen ----------
// The win screen is the harbor scene with the results rolling up over it (docs/HARBOR-PLAN.md). The old one (the
// win cards) is kept for comparing: ?harbor-win=old, on any address. It only changes what's drawn, never what's saved.
export const harborWin = !(typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('harbor-win') === 'old');
