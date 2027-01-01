// Why each rare sighting came, in a few words: one list for Your fleet's cards (screens/fleet/RareSightings.tsx) and
// the harbor's tap notes (rules/harborNotes.ts), so the two always say the same thing. Practice's urchins share a card
// of their own (RareSightings: practiceUrchins).
import type { SightingKind } from '../model/player';

export const SIGHTING_WHY: Record<Exclude<SightingKind, 'urchin' | 'coralurchin'>, string> = {
  albatross: 'Every ship right, every spot wrong.',
  nautilus: 'The same score in the Bay and the Open Sea on one day.',
  crab: 'The Bay took more guesses than the Open Sea.',
  hermit: 'You kept trying and won.',
  walrus: 'A Bay win on the very last row.',
  pinkwalrus: 'An Open Sea win on the very last row.',
  lobster: 'An albatross on your first Bay guess.',
  bluelobster: 'An albatross on your first Open Sea guess.',
  barnacle: 'For sticking with it, no matter what.',
  starfish: 'Five Bay wins from the Harbor log.',
  sanddollar: 'Five Open Sea wins from the Harbor log.',
  buttercupurchin: 'He came to keep you company.',
  orca: 'She swims by when you match Knuth, or beat him. Hints count as steps for both of you.',
};
