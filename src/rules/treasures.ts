// Training's treasures (docs/TRAINING-PLAN.md; docs/mockups/helper-treasures.html): eight, with plain names (no
// jargon), found by reviewing an Open Sea game and kept in the treasure chest. The gold coin is set aside for later.
// A pearl and a coral for each helper, measured against that helper's own game; the conch and the sea glass are yours.
import type { GameState } from '../model/game';
import { allFleets, fleetsLeft } from './solver/fleets';
import { cluesBefore, fleetsAfter, stepsOf } from './solver/fromGame';
import { knowledgeOf } from './solver/knowledge';

import type { Treasure } from '../model/ids';
import { helperName, type Helper } from './review';
export type { Treasure };

// found: how the end card names it in a sentence ("You found a white pearl and a piece of sea glass.").
// why: what a found one was for. how: how to find one, while none has been found (the chest says each).
// helper: whose game it's measured against (beat them for their pearl, tie them for their coral).
// The order is the shelf's: the pearls and the conch, then the corals and the sea glass.
export type TreasureInfo = { kind: Treasure; name: string; found: string; badge: string; why: string; how: string; helper?: Helper };
const pearl = (kind: Treasure, helper: Helper, name: string, color: string): TreasureInfo => ({ kind, helper, name, found: `a ${color} pearl`,
  badge: `Beat ${helperName(helper)}`, why: `You found the fleet in fewer guesses than ${helperName(helper)}.`, how: `Find the fleet in fewer guesses than ${helperName(helper)}.` });
const coral = (kind: Treasure, helper: Helper, name: string, found: string): TreasureInfo => ({ kind, helper, name, found,
  badge: `Tied with ${helperName(helper)}`, why: `You and ${helperName(helper)} found it in the same number of guesses.`, how: `Find the fleet in the same number of guesses as ${helperName(helper)}.` });
export const TREASURES: TreasureInfo[] = [
  pearl('pearl', 'knuth', 'White pearl', 'white'),
  pearl('pearl-steady', 'steady', 'Pink pearl', 'pink'),
  pearl('pearl-explorer', 'explorer', 'Black pearl', 'black'),
  { kind: 'conch', name: 'Conch', found: 'a conch shell', badge: 'Nothing wasted', why: 'Every guess could have been the fleet.',
    how: 'Make every guess one that could still be the fleet.' },
  coral('coral', 'knuth', 'Branching coral', 'a sprig of branching coral'),
  coral('coral-steady', 'steady', 'Pom-pom coral', 'a sprig of pom-pom coral'),
  coral('coral-explorer', 'explorer', 'Bubble coral', 'a piece of bubble coral'),
  { kind: 'glass', name: 'Sea glass', found: 'a piece of sea glass', badge: 'Sharp eyes', why: 'Every ship you had pinned down stayed in its spot.',
    how: "Once a ship's spot is certain, keep it there in every later row." },
];
const PEARL_OF: Record<Helper, Treasure> = { knuth: 'pearl', steady: 'pearl-steady', explorer: 'pearl-explorer' };
const CORAL_OF: Record<Helper, Treasure> = { knuth: 'coral', steady: 'coral-steady', explorer: 'coral-explorer' };

// What a finished game earns. helperSteps: each helper's own game on the same fleet (with your hints at the same
// rows), as many rows as it took; steps (rows plus hints, stepsOf) are compared; a helper left out earns nothing. Nothing for a game that didn't find the fleet.
export function treasuresFor(game: GameState, helperSteps: Partial<Record<Helper, number>>): Treasure[] {
  if (game.status !== 'won') return [];
  const steps = stepsOf(game);
  const found: Treasure[] = [];
  for (const [helper, rows] of Object.entries(helperSteps) as [Helper, number][]) {
    const theirs = stepsOf(game, rows);
    if (steps < theirs) found.push(PEARL_OF[helper]);
    if (steps === theirs) found.push(CORAL_OF[helper]);
  }
  // Nothing wasted: every row was still a fleet that fit the clues before it.
  const slots = game.guesses[0].length;
  if (game.guesses.every((guess, row) => fleetsLeft(cluesBefore(game, row), allFleets(slots)).some((f) => f.every((s, i) => s === guess[i])))) {
    found.push('conch');
  }
  // Sharp eyes: once a spot was certain, every later row kept that ship there (and at least one spot was certain
  // before the last row, so there was something to keep).
  const known = game.guesses.slice(0, -1).map((_, row) => knowledgeOf(fleetsAfter(game, row), slots).spots);
  const pinned = known.some((spots) => spots.some((s) => s !== null));
  const kept = known.every((spots, row) => game.guesses.slice(row + 1).every((guess) => spots.every((s, i) => s === null || guess[i] === s)));
  if (pinned && kept) found.push('glass');
  return found;
}

export const treasureList = (found: Treasure[]) => {
  const names = TREASURES.filter((t) => found.includes(t.kind)).map((t) => t.found);
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};
