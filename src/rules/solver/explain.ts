// Training's words (docs/TRAINING-PLAN.md, "What each row shows"): every line is worked out from the game, so it's
// always true. Pure, no React. The tone is cozy: a row doesn't have to try to win to do good work.
import type { GameState } from '../../model/game';
import type { Ship } from '../../model/ids';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';
import { allFleets, fleetsLeft, worstCase, type Clue, type Fleet } from './fleets';
import { cluesFor, fleetsAfter, hintsOf, stepsOf } from './fromGame';
import { knowledgeOf, type Knowledge } from './knowledge';
import type { RowScore } from './stats';

const name = (ship: Ship) => `the ${SHIP_NAMES[SHIP_KINDS[ship]].toLowerCase()}`;
const count = (n: number) => n.toLocaleString('en-US');
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);
const ROW_WORDS = ['no', 'one', 'two', 'three', 'four', 'five'];
const inWords = (n: number) => ROW_WORDS[n] ?? count(n);

// A guess's shape: how its ships repeat. Only the shape matters to how much a first row can tell you.
const SHAPES: Record<string, string> = {
  '5': 'Five of one ship', '4+1': 'Four of one ship and a single', '3+2': 'Three of one ship and a pair',
  '3+1+1': 'Three of one ship and two singles', '2+2+1': 'Two pairs and a single', '2+1+1+1': 'A pair and three singles',
  '1+1+1+1+1': 'Five different ships',
};
export function shapeOf(guess: Fleet): string {
  const counts = [...new Set(guess)].map((s) => guess.filter((x) => x === s).length).sort((a, b) => b - a).join('+');
  return SHAPES[counts] ?? `${guess.length} ships`;
}

const fleetsBefore = (game: GameState, row: number, rows: Fleet[]) => fleetsLeft(cluesFor(game, row, rows), allFleets(rows[row].length));

// What a row did: its shape, what it kept and tried, what it ruled out, and the fleets it left against the most it
// could have left. Example: "Two pairs and a single. You kept 2 ships from row 1 and tried 1 new one. It ruled out the
// coral yacht. 58 fleets left (it could have left up to 312)."
export function factLine(game: GameState, row: number, left: number, who: 'You' | string = 'You', rows: Fleet[] = game.guesses): string {
  const guess = rows[row];
  const parts = [`${shapeOf(guess)}.`];
  if (row > 0) {
    const ships = [...new Set(guess)];
    const kept = ships.filter((s) => rows[row - 1].includes(s)).length;
    const fresh = ships.filter((s) => !rows.slice(0, row).some((r) => r.includes(s))).length;
    const keptText = kept ? `kept ${inWords(kept)} ${kept === 1 ? 'ship' : 'ships'} from row ${row}` : `kept none from row ${row}`;
    const freshText = fresh ? `tried ${inWords(fresh)} new ${fresh === 1 ? 'one' : 'ones'}` : 'tried no new ships';
    parts.push(`${who} ${keptText} and ${freshText}.`);
  }
  const before = fleetsBefore(game, row, rows);
  const was = knowledgeOf(before, guess.length).ruledOut;
  const now = knowledgeOf(fleetsAfter(game, row, guess, rows), guess.length);
  const ruled = now.ruledOut.filter((s) => !was.includes(s));
  if (ruled.length) parts.push(`It ruled out ${list(ruled.map(name))}.`);
  parts.push(left === 1
    ? 'Only the fleet was left.'
    : left === before.length
      ? `It left the same ${count(left)} fleets as before. Playing one of them would have had a 1 in ${count(left)} chance to win.`
      : `${count(left)} fleets left (it could have left up to ${count(worstCase(guess, before))}).`);
  return parts.join(' ');
}
// The hints used just before a row, each with what it did: "Lookout: the coral yacht ruled out, 266 to 120 fleets."
export function hintLines(game: GameState, row: number): string[] {
  const slots = game.guesses[0].length;
  const rows: Clue[] = cluesFor(game, row).filter((c) => c.kind === 'row');
  const hints = hintsOf(game);
  return hints.flatMap((h, i) => {
    if (h.row !== row) return [];
    const earlier: Clue[] = hints.slice(0, i).filter((x) => x.row <= row)
      .map((x) => (x.kind === 'out' ? { kind: 'out', ship: x.ship } : { kind: 'pinned', spot: x.spot, ship: x.ship }));
    const clue: Clue = h.kind === 'out' ? { kind: 'out', ship: h.ship } : { kind: 'pinned', spot: h.spot, ship: h.ship };
    const from = fleetsLeft([...earlier, ...rows], allFleets(slots)).length;
    const to = fleetsLeft([...earlier, clue, ...rows], allFleets(slots)).length;
    return [h.kind === 'out'
      ? `Lookout: ${name(h.ship)} ruled out, ${count(from)} to ${count(to)} fleets.`
      : `Spyglass: ${name(h.ship)} in spot ${h.spot + 1}, ${count(from)} to ${count(to)} fleets.`];
  });
}

// A row's skill in words for the tables: a row that told nothing new (the same fleets left after it as before)
// scores 0, which reads harsher than it is, so it says "No new info".
export const skillText = (s: RowScore) => (s.bits === 0 && s.left > 1 ? 'No new info' : String(s.skill));

// One tip, when one fits the row: the first that applies, or none.
export function tipFor(game: GameState, row: number, known: Knowledge | null): string | null {
  const guess = game.guesses[row];
  const marks = game.feedback[row];
  if (marks.exact + marks.near === 0) return 'A row with nothing right rules out a lot: every ship in it is gone.';
  if (row === 0) return "The opener that does the most work isn't always the one that finds the most right.";
  if (known) {
    const unplaced = known.atLeast.flatMap((n, s) => (n > 0 && !known.spots.includes(s) ? [s] : []));
    if (unplaced.some((s) => !game.guesses[row + 1]?.includes(s)) && marks.exact < guess.length) {
      return 'Keep a ship you know is out there, and move it to learn its spot.';
    }
  }
  return null;
}

// "You could have known": spots that became certain after this row, but that you filled a row or more later.
// knownAfter: what was certain after each of your rows.
export function couldHaveKnown(game: GameState, row: number, knownAfter: Knowledge[]): string[] {
  const now = knownAfter[row], was = row > 0 ? knownAfter[row - 1] : null;
  return now.spots.flatMap((ship, spot) => {
    // Nothing to say on the last row (the winning row placed every ship itself; after a loss no row came after).
    if (ship === null || was?.spots[spot] === ship || row === game.guesses.length - 1) return [];
    const placed = game.guesses.findIndex((g, r) => r > row && g[spot] === ship);
    if (placed === row + 1) return []; // you used it straight away
    const why = `After row ${row + 1}, ${name(ship)} had to be in spot ${spot + 1}.`;
    return [placed === -1 ? `${why} You didn't place it there after that.` : `${why} You placed it there in row ${placed + 1}.`];
  });
}

// The friendly line under the Summary, and the luck that decided the game, if it did (more than LUCK_MARGIN apart on
// average). stepsHelper: the helper's own game, in steps (rows plus hints, stepsOf).
export const LUCK_MARGIN = 5;
export function summaryLine(game: GameState, helperName: string, stepsHelper: number): string {
  const steps = stepsOf(game);
  if (game.status !== 'won') return `The fleet slipped away this time. ${helperName} needed ${stepsHelper}: step through to see how the clues added up.`;
  if (steps < stepsHelper) return `You beat ${helperName} today: ${steps} to ${stepsHelper}.`;
  if (steps === stepsHelper) return `You and ${helperName} both needed ${steps}.`;
  return `${helperName} needed ${stepsHelper}, and you needed ${steps}. Step through to see where your paths split.`;
}

// Luck, framed kindly: only when the helper was luckier, by more than LUCK_MARGIN on average. Then the helper's
// luckiest row if it was clearly lucky, otherwise your unluckiest row.
const average = (scores: RowScore[]) => scores.reduce((sum, s) => sum + s.luck, 0) / Math.max(1, scores.length);
const LUCKY = 60;
export function luckLine(yours: RowScore[], helpers: RowScore[], helperName: string): string | null {
  if (!yours.length || !helpers.length || average(helpers) - average(yours) <= LUCK_MARGIN) return null;
  const luckiest = helpers.reduce((best, s, k) => (s.luck > helpers[best].luck ? k : best), 0);
  const usually = (s: RowScore) => `that guess usually leaves about ${count(Math.round(s.expected))} fleets, and it left ${count(s.left)}`;
  if (helpers[luckiest].luck >= LUCKY) return `${helperName}'s row ${luckiest + 1} was lucky: ${usually(helpers[luckiest])}.`;
  const unluckiest = yours.reduce((worst, s, k) => (s.luck < yours[worst].luck ? k : worst), 0);
  return `Your row ${unluckiest + 1} was unlucky: ${usually(yours[unluckiest])}.`;
}

// For an older save, whose hints are counted only before the last row (fromGame.ts: hintsOf).
export const OLD_HINTS_NOTE = "This game was saved before hints kept the row they were used on, so they're counted just before the last row.";
