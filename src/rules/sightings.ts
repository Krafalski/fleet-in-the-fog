// Fleet in the Fog: which animal you sight, in which harbor, and who visits on which day. Every choice lives here
// as a plain list; the win card, the harbor, the Harbor log and Your fleet all ask this file, so changing an animal
// is a one-line edit. (The drawings: art/Creature.tsx. Where each one swims in the harbor: harbor-scene/layout.ts.)
//
// Bay: baby animals. Open Sea: more serious ones (the seahorses aside).
import type { BaseMode, CreatureKind, Mode } from '../model/ids';
import type { GameState } from '../model/game';
import { isPractice } from './game';
import type { SceneryKind } from '../art/Scenery';

// A winning score's animal (score = guesses + hints + spyglass points; lower is better). The list is in score order,
// from 1 up; any score past the end brings `beyond` (hints can push a score past the last row).
export const LADDERS: Record<BaseMode, { animals: CreatureKind[]; beyond: CreatureKind }> = {
  easy: {
    animals: ['whale', 'beluga', 'octopus', 'seahorse', 'babyturtle'],
    beyond: 'dumbo',
  },
  hard: {
    animals: ['whale', 'beluga', 'manta', 'squid', 'narwhal', 'sailfish', 'shark', 'jellyfish', 'turtle', 'seahorse'],
    beyond: 'anglerfish',
  },
};

// Practice goes further, for games that take more than the board's rows (Lookouts and Spyglasses add to the score):
// each daily ladder, then more animals, then a sea urchin, an unusual visitor found only in practice.
type Ladder = { animals: CreatureKind[]; beyond: CreatureKind };
export const PRACTICE_LADDERS: Record<BaseMode, Ladder> = {
  easy: { animals: [...LADDERS.easy.animals, 'jellyfish', 'turtle', 'anglerfish', 'dumbo'], beyond: 'urchin' },
  hard: { animals: [...LADDERS.hard.animals, 'octopus', 'babyturtle', 'dumbo', 'anglerfish'], beyond: 'coralurchin' },
};

// Every animal a harbor's practice can bring, in score order: what the practice chest shows (data/practiceChest.ts).
export const practiceShelf = (base: BaseMode): CreatureKind[] => [...PRACTICE_LADDERS[base].animals, PRACTICE_LADDERS[base].beyond];
// The score that brings a practice animal, or null for the one past the end (any higher score: kept a mystery).
export function practiceScoreOf(base: BaseMode, kind: CreatureKind): number | null {
  const at = PRACTICE_LADDERS[base].animals.indexOf(kind);
  return at < 0 ? null : at + 1;
}

// A practice animal that belongs to the other harbor's daily ladder (an Open Sea animal in Bay practice, and the other
// way round): drawn in colors of its own (art/practiceColors.ts), so it's never confused with the daily one.
export const crossoverIn = (base: BaseMode, kind: CreatureKind): boolean =>
  PRACTICE_LADDERS[base].animals.includes(kind) && !LADDERS[base].animals.includes(kind) && LADDERS[base].beyond !== kind;

// Visitors in both harbors, by the puzzle's weekday (0 = Sunday). They swim the other way from the day's animal.
// Two names on one day would take turns, a week each. Monday gets the pufferfish: Mondays are rough for everyone.
export const VISITORS: Record<number, CreatureKind | [CreatureKind, CreatureKind]> = {
  0: 'seal', 1: 'puffer', 2: 'sunfish', 3: 'humpback', 4: 'seadragon', 5: 'sunfish', 6: 'whaleshark',
};

// The parrot that pops up when you copy your result to share.
export const SHARE_PARROT: SceneryKind = 'parrot-blue';

// ---------- asking the table ----------

// Which harbor a game belongs to: the Bay (Bay boards and Bay practice) or the Open Sea.
export const harborOf = (mode: Mode): BaseMode => (mode.includes('hard') ? 'hard' : 'easy');
// A practice game's animals follow its marks: under each ship, the Bay's; totals only, the Open Sea's.
export const practiceHarbor = (state: Pick<GameState, 'perSpot'>): BaseMode => (state.perSpot ? 'easy' : 'hard');
// The animal a practice win brings (practice has its own, longer ladders).
export const practiceSightingFor = (points: number, state: Pick<GameState, 'perSpot'>): CreatureKind =>
  pick(PRACTICE_LADDERS[practiceHarbor(state)], points);
export const harborOfGame = (state: Pick<GameState, 'perSpot' | 'mode'>): BaseMode =>
  (isPractice(state.mode) ? practiceHarbor(state) : harborOf(state.mode));

// The highest score with its own spot: the `beyond` animal's (one past the last row's animal).
export const topScore = (base: BaseMode) => LADDERS[base].animals.length + 1;

// Which spot a score counts toward (scores past the end all count toward `beyond`).
export const sightingBucket = (points: number, base: BaseMode) => Math.max(1, Math.min(points, topScore(base)));

// The animal a winning score brings in a game.
export const sightingFor = (points: number, base: BaseMode): CreatureKind => pick(LADDERS[base], points);
// A score's spot on a ladder: 1 is the first animal, and past the end, `beyond`.
const pick = ({ animals, beyond }: Ladder, points: number): CreatureKind => animals[Math.max(1, points) - 1] ?? beyond;

// Every spot in a game's ladder, in score order: what Your fleet and the previews list.
export function ladderOf(base: BaseMode): { score: number; kind: CreatureKind; orMore: boolean }[] {
  const { animals, beyond } = LADDERS[base];
  return [...animals.map((kind, i) => ({ score: i + 1, kind, orMore: false })), { score: animals.length + 1, kind: beyond, orMore: true }];
}

// Who visits on a puzzle's day ('YYYY-MM-DD'), going by the puzzle's date, so an archive Saturday brings the seal.
export function visitorFor(dateKey: string): CreatureKind {
  const day = Date.parse(`${dateKey}T12:00:00Z`) / 86_400_000;
  const v = VISITORS[new Date(`${dateKey}T12:00:00Z`).getUTCDay()];
  return Array.isArray(v) ? v[Math.floor(day / 7) % 2] : v;
}

// Every weekday visitor, once each, in the order they come in a week (Monday first).
export const VISITOR_KINDS: CreatureKind[] = [...new Set([1, 2, 3, 4, 5, 6, 0].flatMap((d) => [VISITORS[d]].flat()))];

// When a visitor comes, in words: 'Tuesdays and Fridays', 'Saturdays and Sundays', 'every other Wednesday'.
const DAY_NAMES = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
export function visitorDays(kind: CreatureKind): string {
  const days = [1, 2, 3, 4, 5, 6, 0].filter((d) => [VISITORS[d]].flat().includes(kind));
  const shared = days.some((d) => Array.isArray(VISITORS[d]));
  const names = days.map((d) => DAY_NAMES[d]);
  return shared ? `every other ${names.join(' and ').replace(/s\b/g, '')}` : names.join(' and ');
}

// Every animal any ladder or visitor uses (for checks and previews).
export const ALL_SIGHTED: CreatureKind[] = [...new Set([
  ...Object.values(LADDERS).flatMap((l) => [...l.animals, l.beyond]), ...Object.values(VISITORS).flat(),
])];
