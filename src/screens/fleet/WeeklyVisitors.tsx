// Weekly visitors: the animals who visit the harbor on their weekday (rules/sightings.ts), swimming the other way.
// Grey with when they come until one is seen, then lit with the day it was first seen. No counts: they're regulars.
import { InfoCard } from '../../ui/InfoCard';
import { Creature } from '../../art/Creature';
import { formatDate } from '../../rules/dates';
import { CREATURE_NAMES } from '../../rules/creatures';
import { VISITOR_KINDS, visitorDays } from '../../rules/sightings';
import { Description } from '../../game-pieces/Description';

export function WeeklyVisitors({ seen }: { seen: Record<string, string | null> }) {
  return (
    <>
      <header id="fleet-visitors" className="fleet__section-head">
        <h2>Weekly visitors</h2>
        <Description>Regulars who swim through the harbor on their day, after a win.</Description>
      </header>
      {VISITOR_KINDS.map((kind) => {
        const first = seen[kind] ?? null;
        const days = visitorDays(kind);
        return (
          <InfoCard key={kind} id={`fleet-visitor-${kind}`} variant="sighting" lit={!!first} artHidden={!first}
            art={<Creature kind={kind} size={1.1} />} title={CREATURE_NAMES[kind]}
            line={first ? `Visits ${days}. First seen ${formatDate(first, false)}.` : `Visits the harbor ${days}, when you win.`} />
        );
      })}
    </>
  );
}
