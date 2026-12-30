// Training's treasures (docs/TRAINING-PLAN.md): four, with plain names (no jargon), found by
// reviewing an Open Sea game and kept in the treasure chest. The gold coin is set aside for a later idea.
// Always measured against Knuth, whichever helper you compare with.
import type { GameState } from '../model/game';
import { allFleets, fleetsLeft } from './solver/fleets';
import { cluesBefore, fleetsAfter } from './solver/fromGame';
import { knowledgeOf } from './solver/knowledge';

import type { Treasure } from '../model/ids';
export type { Treasure };

// found: how the end card names it in a sentence ("You found a pearl and a piece of sea glass.").
// why: what a found one was for. how: how to find one, while none has been found (the chest says each).
export const TREASURES: { kind: Treasure; name: string; found: string; badge: string; why: string; how: string }[] = [
  { kind: 'pearl', name: 'Pearl', found: 'a pearl', badge: 'Beat the pilot', why: 'You found the fleet in fewer guesses than Knuth.',
    how: 'Find the fleet in fewer guesses than Knuth.' },
  { kind: 'coral', name: 'Coral', found: 'a sprig of coral', badge: 'Tied with the pilot', why: 'You and Knuth found it in the same number of guesses.',
    how: 'Find the fleet in the same number of guesses as Knuth.' },
  { kind: 'conch', name: 'Conch', found: 'a conch shell', badge: 'Nothing wasted', why: 'Every guess could have been the fleet.',
    how: 'Make every guess one that could still be the fleet.' },
  { kind: 'glass', name: 'Sea glass', found: 'a piece of sea glass', badge: 'Sharp eyes', why: 'Every ship you had pinned down stayed in its spot.',
    how: "Once a ship's spot is certain, keep it there in every later row." },
];

// What a finished game earns. knuthSteps: Knuth's own game on the same fleet, with your hints at the same rows.
// Nothing for a game that didn't find the fleet.
export function treasuresFor(game: GameState, knuthSteps: number): Treasure[] {
  if (game.status !== 'won') return [];
  const steps = game.guesses.length;
  const found: Treasure[] = [];
  if (steps < knuthSteps) found.push('pearl');
  if (steps === knuthSteps) found.push('coral');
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
