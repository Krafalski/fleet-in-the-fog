// The rare sightings by the names people type in the address (sausage case): ?add-rare= and the ?harbor= preview.
import type { SightingKind } from '../model/player';

export const RARE_NAMES = ['albatross', 'nautilus', 'crab', 'hermit-crab', 'barnacle', 'starfish', 'sand-dollar', 'red-lobster', 'blue-lobster', 'walrus', 'pink-walrus', 'sea-urchin', 'coral-urchin', 'buttercup-urchin', 'orca'] as const;
export type RareName = (typeof RARE_NAMES)[number];
export const KIND_FOR: Record<RareName, SightingKind> = {
  albatross: 'albatross', nautilus: 'nautilus', crab: 'crab', 'hermit-crab': 'hermit', barnacle: 'barnacle', starfish: 'starfish',
  'sand-dollar': 'sanddollar', 'red-lobster': 'lobster', 'blue-lobster': 'bluelobster', walrus: 'walrus', 'pink-walrus': 'pinkwalrus',
  'sea-urchin': 'urchin', 'coral-urchin': 'coralurchin', 'buttercup-urchin': 'buttercupurchin', orca: 'orca',
};
