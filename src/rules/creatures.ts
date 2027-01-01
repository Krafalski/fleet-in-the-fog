import type { BaseMode, CreatureKind } from '../model/ids';

export const CREATURE_KINDS: CreatureKind[] = ['seal', 'dolphin', 'shark', 'whale', 'manta', 'octopus', 'nautilus', 'squid', 'beluga', 'nessie', 'turtle', 'medic', 'crab', 'hermit', 'barnacle', 'starfish', 'sanddollar', 'lobster', 'bluelobster', 'walrus', 'pinkwalrus', 'seahorse',
  'babyturtle', 'sailfish', 'narwhal', 'jellyfish', 'dumbo', 'anglerfish', 'sunfish', 'seadragon', 'whaleshark', 'humpback', 'puffer', 'urchin', 'coralurchin', 'buttercupurchin', 'orca'];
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
  seahorse: 'Seahorse',
  babyturtle: 'Baby turtle',
  sailfish: 'Sailfish',
  narwhal: 'Narwhal',
  jellyfish: 'Glowing jellyfish',
  dumbo: 'Dumbo octopus',
  anglerfish: 'Anglerfish',
  sunfish: 'Sunfish',
  seadragon: 'Leafy sea dragon',
  whaleshark: 'Whale shark',
  humpback: 'Humpback whale',
  puffer: 'Pufferfish',
  urchin: 'Lavender sea urchin',  // practice, under each ship: a score past the end of its ladder
  coralurchin: 'Coral sea urchin', // practice, totals only: the same
  buttercupurchin: 'Buttercup sea urchin', // any daily loss: he comes to keep you company
  orca: 'Orca', // an Open Sea win in no more steps (guesses and hints) than Knuth's own game
};

// Names that change in the Open Sea, where these animals are drawn differently (art/Creature.tsx: SEA_DRAWINGS).
const SEA_NAMES: Partial<Record<CreatureKind, string>> = { whale: 'Blue whale' };
export const creatureName = (kind: CreatureKind, base: BaseMode = 'easy') =>
  (base === 'hard' && SEA_NAMES[kind]) || CREATURE_NAMES[kind];

// Which animal a score brings, and who visits when: rules/sightings.ts.
