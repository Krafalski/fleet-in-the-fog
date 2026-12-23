// Fleet in the Fog: which animal you sight, in which harbor, and who visits on which day. Every choice lives here
// as a plain list; the win card, the harbor, the Harbor log and Your fleet all ask this file, so changing an animal
// is a one-line edit. (The drawings: art/Creature.tsx. Where each one swims in the harbor: harbor-scene/layout.ts.)
//
// Bay: baby animals. Open Sea: more serious ones (the seahorses aside). Decided by Karo, Dec 22 2026.
import type { BaseMode, CreatureKind, Mode } from '../model/ids';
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

// Visitors in both harbors, by the puzzle's weekday (0 = Sunday). They swim the other way from the day's animal.
// Two names take turns, a week each (Wednesday: the whale shark, then the humpback).
export const VISITORS: Record<number, CreatureKind | [CreatureKind, CreatureKind]> = {
  0: 'seal', 1: 'seadragon', 2: 'sunfish', 3: ['whaleshark', 'humpback'], 4: 'seadragon', 5: 'sunfish', 6: 'seal',
};

// The parrot that pops up when you copy your result to share.
export const SHARE_PARROT: SceneryKind = 'parrot-blue';

// ---------- asking the table ----------

// Which harbor a game belongs to: the Bay (Bay boards and Bay practice) or the Open Sea.
export const harborOf = (mode: Mode): BaseMode => (mode.includes('hard') ? 'hard' : 'easy');

// The highest score with its own spot: the `beyond` animal's (one past the last row's animal).
export const topScore = (base: BaseMode) => LADDERS[base].animals.length + 1;

// Which spot a score counts toward (scores past the end all count toward `beyond`).
export const sightingBucket = (points: number, base: BaseMode) => Math.max(1, Math.min(points, topScore(base)));

// The animal a winning score brings in a game.
export function sightingFor(points: number, base: BaseMode): CreatureKind {
  const { animals, beyond } = LADDERS[base];
  return animals[sightingBucket(points, base) - 1] ?? beyond;
}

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

// Every animal any ladder or visitor uses (for checks and previews).
export const ALL_SIGHTED: CreatureKind[] = [...new Set([
  ...Object.values(LADDERS).flatMap((l) => [...l.animals, l.beyond]), ...Object.values(VISITORS).flat(),
])];
