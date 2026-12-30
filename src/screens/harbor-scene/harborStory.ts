// The harbor scene in words, for screen readers (the drawing itself is hidden from them): one short line telling
// the story of the game. "Your Canoe sails into the harbor. A seal plays on the rocks. An albatross flies overhead."
import { BADGES } from '../../rules/badges';
import { CREATURE_NAMES } from '../../rules/creatures';
import type { HarborCast } from '../../rules/harbor';
import type { SightingKind } from '../../model/player';

// The biplane's banner on a year-win day.
export const yearBanner = (year: 1 | 2) => `${year === 2 ? 730 : 365} safe passages! You're a champion!`;

const boatName = (kind: string) => BADGES.find((b) => b.kind === kind)?.name ?? kind;
const a = (word: string) => (/^[aeiou]/i.test(word) ? `An ${word}` : `A ${word}`);

const AWARD_LINE: Record<SightingKind, string> = {
  albatross: 'An albatross flies overhead.', walrus: 'A walrus lounges on the pier.', pinkwalrus: 'A pink walrus lounges on the pier.',
  barnacle: 'A barnacle clings to a pier post.', crab: 'A crab scuttles about.', nautilus: 'A nautilus drifts by.',
  hermit: 'A hermit crab plods across the sand.', lobster: 'A red lobster sits on the sand.', bluelobster: 'A blue lobster sits on the sand.',
  starfish: '', sanddollar: '', // told with the shore
  urchin: '', coralurchin: '', // practice only: never in the harbor
  orca: '', // told with her visit (below), not as an award
  buttercupurchin: 'A buttercup sea urchin sits on the sand, keeping you company.',
};
const ANIMAL_LINE: Record<string, string> = {
  whale: 'A whale surfaces and shoves everything aside!', beluga: 'A beluga blows bubble rings.', manta: 'A manta ray glides past.',
  shark: 'A shark cruises through.', octopus: 'An octopus pushes along the sand.', turtle: 'A sea turtle swims up to nibble the surface.',
  seal: 'A seal bops his ball up to the lighthouse.', seahorse: 'Seahorses drift by.',
};
const VISITOR_LINE: Record<string, string> = {
  seal: 'A seal visits, bopping his ball up to the lighthouse.', seadragon: 'A leafy sea dragon drifts the other way.',
  puffer: 'A pufferfish puffs up as it passes.', sunfish: 'A sunfish paddles the other way.', whaleshark: 'A whale shark glides the other way.', humpback: 'A humpback whale swims the other way.',
};

export function harborStory(cast: HarborCast): string {
  const lines: string[] = [];
  if (cast.kind === 'loss') {
    lines.push('The ghost ship haunts the empty harbor.');
  } else {
    lines.push(cast.fleet.length ? `Today's fleet heads home on the horizon.` : '');
    if (cast.pier) lines.push(cast.arriving ? `Your ${boatName(cast.pier.kind)} sails into the harbor.` : `Your ${boatName(cast.pier.kind)} is at the pier.`);
    if (cast.animal) lines.push(cast.animal === 'seahorse' && cast.sighted > 1 ? `${cast.sighted} seahorses drift by.` : ANIMAL_LINE[cast.animal] ?? `${a(CREATURE_NAMES[cast.animal].toLowerCase())} swims by.`);
    if (cast.visitor && cast.visitor !== cast.animal) lines.push(VISITOR_LINE[cast.visitor] ?? `${a(CREATURE_NAMES[cast.visitor].toLowerCase())} visits.`);
    if (cast.orca) lines.push(cast.orca.result === 'tie' ? 'An orca swims by: you tied Knuth today.' : 'An orca swims by: you beat Knuth today.');
    if (cast.diver) lines.push('A diver peeks out from behind a rock by the lighthouse.');
    if (cast.dolphins) lines.push(cast.dolphins.kind === 'medic' ? 'The rescue dolphin brings your boat a life ring.'
      : cast.dolphins.count === 1 ? 'A dolphin swims by.' : `${cast.dolphins.count} dolphins swim by.`);
    if (cast.shore) {
      const name = cast.shore.kind === 'starfish' ? 'starfish' : 'sand dollar';
      lines.push(cast.shore.show === 'parade' ? `Five ${name === 'starfish' ? 'starfish' : 'sand dollars'} tumble across!`
        : cast.shore.show === 'resident' ? `${a(name)} rests on the sand.` : `Pale shadows of ${name === 'starfish' ? 'starfish' : 'sand dollars'} wait on the sand.`);
    }
    if (cast.next) lines.push(`The ${boatName(cast.next.kind)} waits in the fog.`);
    if (cast.cup) lines.push(cast.cup.moment
      ? `A ${cast.cup.metal} cup bursts up out of the water${cast.cup.year === 2 ? ', heaped with treasure' : ''}, and a biplane tows a banner: ${yearBanner(cast.cup.year)}`
      : `Your ${cast.cup.metal} cup rests on the sand.`);
  }
  for (const k of cast.awards) if (AWARD_LINE[k]) lines.push(AWARD_LINE[k]);
  return lines.filter(Boolean).join(' ');
}
