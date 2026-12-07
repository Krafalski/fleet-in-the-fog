import type { CreatureKind } from '../model/ids';

export const CREATURE_KINDS: CreatureKind[] = ['seal', 'dolphin', 'shark', 'whale', 'manta', 'octopus', 'nautilus', 'squid', 'beluga', 'nessie', 'turtle', 'medic', 'crab', 'hermit', 'barnacle', 'starfish', 'sanddollar', 'lobster', 'bluelobster', 'walrus', 'pinkwalrus', 'seahorse'];
export const CREATURE_NAMES: Record<CreatureKind, string> = {
  seal: 'Seal',
  dolphin: 'Dolphin',
  shark: 'Shark',
  whale: 'Whale',
  manta: 'Manta ray',
  octopus: 'Octopus',
  nautilus: 'Nautilus',
  squid: 'Squid',
  beluga: 'Beluga',
  nessie: 'Loch Ness monster',
  turtle: 'Sea turtle',
  medic: 'Rescue dolphin', // streak repair
  crab: 'Crab',            // the Bay took more guesses than the Open Sea
  hermit: 'Hermit crab',   // a win after Keep trying
  barnacle: 'Barnacle',    // lost the first Keep trying too: sticking with it, no matter what
  starfish: 'Starfish',    // 5 Bay wins in the Harbor log
  sanddollar: 'Sand dollar', // 5 Open Sea wins in the Harbor log
  lobster: 'Red lobster',  // an albatross on the first Bay guess
  bluelobster: 'Blue lobster', // an albatross on the first Open Sea guess
  walrus: 'Walrus',        // a Bay win on the very last row
  pinkwalrus: 'Pink walrus', // an Open Sea win on the very last row
  seahorse: 'Seahorse',    // the commonest sighting: a score of 8 or more
};

// Which creature you sight for a winning score of N (score = guesses + hints). Commonest first, rarest last:
// from the shoreline out to the deep sea. The seahorse covers a score of 8 or more. Shown as a 4 x 2 grid in this order.
// Not on the ladder: squid (spare), nessie (saved for a mystery), dolphin (the streak-repair rescuer);
// nautilus, crab and hermit crab are their own awards.
export const CREATURE_LADDER: { score: number; kind: CreatureKind }[] = [
  { score: 8, kind: 'seahorse' },
  { score: 7, kind: 'seal' },
  { score: 6, kind: 'turtle' },
  { score: 5, kind: 'octopus' },
  { score: 4, kind: 'shark' },
  { score: 3, kind: 'manta' },
  { score: 2, kind: 'beluga' },
  { score: 1, kind: 'whale' },
];

// The top of the ladder: a score of this or more brings the commonest sighting (the seahorse).
export const LADDER_TOP = CREATURE_LADDER[0].score;
// The creature a winning score brings (score = guesses + hints).
export function creatureForScore(points: number): CreatureKind {
  return (CREATURE_LADDER.find((c) => c.score === Math.min(points, LADDER_TOP)) ?? CREATURE_LADDER[0]).kind;
}
