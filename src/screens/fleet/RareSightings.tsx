// Rare sightings: special moments in a game. Each card is grey with how to find it until it's sighted, then
// lights up with how many and when. The compasses close the list.
import { useState, type ReactNode } from 'react';
import { Compass } from '../../art/Compass';
import { InfoCard } from '../../ui/InfoCard';
import { formatDate } from '../../rules/dates';
import { Creature } from '../../art/Creature';
import { UrchinPair } from '../../art/Urchins';
import { Scenery } from '../../art/Scenery';
import { ARCHIVE_WINS_NEEDED } from '../../data/api';
import { CREATURE_NAMES } from '../../rules/creatures';
import { SIGHTING_WHY } from '../../rules/sightingLines';
import type { ExtraKind } from '../../model/ids';
import type { Progress } from '../../model/views';
import { Description } from '../../game-pieces/Description';

export type RareItem = { kind: string; art: ReactNode; name: string; first: string | null; count: number; gotLine: string; todo: string; once?: boolean };

// The bottom cards for the newer sightings, in order. once: earned one time only (no count).
const EXTRA_CARDS: { kind: ExtraKind; once: boolean; got: string; todo: string }[] = [
  { kind: 'walrus', once: false, got: SIGHTING_WHY.walrus, todo: 'Sighted when you win the Bay on its very last row.' },
  { kind: 'pinkwalrus', once: false, got: SIGHTING_WHY.pinkwalrus, todo: 'Sighted when you win the Open Sea on its very last row.' },
  { kind: 'lobster', once: false, got: SIGHTING_WHY.lobster, todo: 'Sighted when your very first Bay guess is an albatross: every ship right, every spot wrong.' },
  { kind: 'bluelobster', once: false, got: SIGHTING_WHY.bluelobster, todo: 'Sighted when your very first Open Sea guess is an albatross. As rare as the real thing.' },
  { kind: 'barnacle', once: true, got: SIGHTING_WHY.barnacle, todo: 'Sighted when you lose a game, tap Keep trying, and lose that one too.' },
  { kind: 'starfish', once: true, got: SIGHTING_WHY.starfish, todo: `Sighted after ${ARCHIVE_WINS_NEEDED} Bay wins from the Harbor log.` },
  { kind: 'sanddollar', once: true, got: SIGHTING_WHY.sanddollar, todo: `Sighted after ${ARCHIVE_WINS_NEEDED} Open Sea wins from the Harbor log.` },
  // The buttercup urchin: every daily loss brings him, to keep you company.
  { kind: 'buttercupurchin', once: false, got: SIGHTING_WHY.buttercupurchin, todo: 'An unusual visitor who turns up when the fleet slips away.' },
];

// The creature kinds that have a card under Rare sightings.
export const RARE_KINDS = ['albatross', 'nautilus', 'crab', 'hermit', ...EXTRA_CARDS.map((c) => c.kind as string), 'urchin', 'coralurchin'];

// The rare sightings, in the order they're shown: the albatross, nautilus, crab and hermit crab, then the rest.
export function rareItemsFrom(p: Progress): RareItem[] {
  return [
    { kind: 'albatross', art: <Scenery kind="albatross" size={1.1} />, name: 'Albatross', first: p.albatross, count: p.albatrossCount,
      gotLine: SIGHTING_WHY.albatross, todo: 'Sighted when a guess has every ship right, but every one in the wrong spot.' },
    { kind: 'nautilus', art: <Creature kind="nautilus" size={1.1} />, name: 'Nautilus', first: p.nautilus, count: p.nautilusCount,
      gotLine: SIGHTING_WHY.nautilus, todo: 'Sighted when you win the Bay and the Open Sea with the same score on the same day.' },
    { kind: 'crab', art: <Creature kind="crab" size={1.1} />, name: 'Crab', first: p.crab, count: p.crabCount,
      gotLine: SIGHTING_WHY.crab, todo: 'Sighted when the Bay takes you more guesses than the Open Sea on the same day, and you win both.' },
    { kind: 'hermit', art: <Creature kind="hermit" size={1.1} />, name: 'Hermit crab', first: p.hermit, count: p.hermitCount,
      gotLine: SIGHTING_WHY.hermit, todo: 'Sighted when you lose a daily game, tap Keep trying, and win.' },
    ...EXTRA_CARDS.map((c) => ({ kind: c.kind, art: <Creature kind={c.kind} size={1.1} />, name: CREATURE_NAMES[c.kind],
      first: p.extras[c.kind].first, count: p.extras[c.kind].count, gotLine: c.got, todo: c.todo, once: c.once })),
    practiceUrchins(p),
  ];
}

// Practice's sea urchins share one card, like the compasses: the first one found alone, then, with
// both, one drawing of the pair swapping hats. A hint, not the how: a practice win that took far more than its rows.
function practiceUrchins(p: Progress): RareItem {
  const lavender = p.extras.urchin, coral = p.extras.coralurchin;
  const first = [lavender.first, coral.first].filter((d): d is string => !!d).sort()[0] ?? null;
  const count = lavender.count + coral.count;
  const todo = 'An unusual visitor, only ever seen in Practice. It comes in more than one color.';
  if (lavender.first && coral.first) {
    return { kind: 'urchin', art: <UrchinPair size={1.1} />, name: 'Practice sea urchins', first, count,
      gotLine: 'Unusual visitors from Practice, in lavender and coral.', todo };
  }
  const kind = coral.first ? 'coralurchin' : 'urchin';
  return { kind: 'urchin', art: <Creature kind={kind} size={1.1} />, name: CREATURE_NAMES[kind], first, count,
    gotLine: `An unusual visitor from Practice. ${coral.first ? 'There\'s a lavender one too.' : 'There\'s a coral one too.'}`, todo };
}

const sightedLine = (r: RareItem) => (r.once
  ? `Sighted ${formatDate(r.first!, false)}.`
  : `Sighted ${r.count === 1 ? 'once' : `${r.count} times`}, first on ${formatDate(r.first!, false)}.`);

// focus: the sighting the screen was opened at (from a card on the results), once the fleet has loaded.
export function RareSightings({ items, compass, silverCompass, focus = null }: { items: RareItem[]; compass: string | null; silverCompass: string | null; focus?: string | null }) {
  const both = compass && silverCompass;
  // A little easter egg: tap a rare sighting you've found to set it moving, tap again to stop it.
  // (It also plays its move on the results card the day you find it.) Not found yet: no move, no tap.
  const [moving, setMoving] = useState<Set<string>>(() => new Set());
  const toggle = (kind: string) => setMoving((was) => { const now = new Set(was); if (!now.delete(kind)) now.add(kind); return now; });
  return (
    <>
      <header id="fleet-rare" className="fleet__section-head">
        <h2>Rare sightings</h2>
        <Description>Special moments in a game. Grey ones say how to find them.</Description>
      </header>
      {items.map((r) => (
        <InfoCard key={r.kind} id={`fleet-rare-${r.kind}`} variant="sighting" lit={!!r.first} artHidden={!r.first} art={r.art}
          title={r.name} line={r.first ? `${r.gotLine} ${sightedLine(r)}` : r.todo} focused={r.kind === (focus === 'coralurchin' ? 'urchin' : focus)}
          onClick={r.first ? () => toggle(r.kind) : undefined} pressed={r.first ? moving.has(r.kind) : undefined} />
      ))}
      {/* The compasses: gold for reading How to build your fleet, silver for reading Help.
          With both, the gold one sits on top and the silver one is shut and tucked behind it. */}
      <InfoCard variant="compass" lit={!!(compass || silverCompass)}
        art={both
          ? <span className="compass-stack"><Compass size={1.05} metal="silver" closed /><Compass size={1.2} /></span>
          : <Compass size={1.2} metal={silverCompass ? 'silver' : 'gold'} locked={!compass && !silverCompass} />}
        title={both ? 'Compasses' : silverCompass ? 'Silver compass' : 'Compass'}
        line={both
          ? `For finding your bearings, twice over. Gold found ${formatDate(compass, false)}, silver ${formatDate(silverCompass, false)}.`
          : compass ? `For finding your bearings. Found ${formatDate(compass, false)}. There's a silver one hidden somewhere too.`
          : silverCompass ? `For finding your bearings. Found ${formatDate(silverCompass, false)}. There's a gold one hidden somewhere too.`
          : 'Hidden somewhere for curious captains.'} />
    </>
  );
}
