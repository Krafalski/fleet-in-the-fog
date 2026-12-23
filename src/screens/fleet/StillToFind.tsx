// Still to find: only what you haven't found yet, the animals first, then the boats in earning order.
import { Boat } from '../../art/Boat';
import { Creature } from '../../art/Creature';
import type { Sighting, BoatDetail } from './fleetTypes';
import type { BadgeKind } from '../../model/ids';
import type { Badge, BoatLook } from '../../model/fleet';
import { cx } from '../../ui/cx';

type Props = { sightings: Sighting[]; badges: Badge[]; earnedOn: (kind: string) => string | undefined; describe: (badge: Badge) => BoatDetail; lookOf: (kind: string) => BoatLook };

export function StillToFind({ sightings, badges, earnedOn, describe, lookOf }: Props) {
  return (
        <ul className="fleet__list">
          {sightings.every((s) => s.got) && badges.every((b) => earnedOn(b.kind)) && (
            <li className="fleet__item fleet__item--all"><p className="fleet__note">Every animal and every boat is in your fleet.</p></li>
          )}
          {/* Animals not sighted yet: what score brings each one (no counts: they're all still 0). */}
          {sightings.filter((s) => !s.got).map((s) => (
            <li key={s.id} className="fleet__item" aria-label={`${s.name}, ${s.how}, not yet sighted`}>
              <div className="fleet__icon"><Creature kind={s.kind} harbor={s.harbor} look="locked" size={1.3} /></div>
              <div>
                <div className="fleet__item-head fleet__item-head--stacked"><span className="fleet__name">{s.name}</span><span className="fleet__how">{s.harbor === 'hard' ? 'Open Sea' : 'Bay'} · {s.how}</span></div>
                <p className="fleet__status">Not yet sighted</p>
              </div>
            </li>
          ))}
          {badges.filter((badge) => !earnedOn(badge.kind)).map((badge) => {
            const d = describe(badge);
            return (
              <li key={badge.kind} className="fleet__item">
                <div className="fleet__icon"><Boat kind={badge.kind as BadgeKind} look={lookOf(badge.kind)} size={1.3} /></div>
                <div>
                  <div className="fleet__item-head fleet__item-head--stacked"><span className="fleet__name">{d.name}</span><span className="fleet__how">{d.how}</span></div>
                  <p className="fleet__note">{d.note}</p>
                  <p className={cx('fleet__status', d.got && 'is-earned')}>{d.status}</p>
                </div>
              </li>
            );
          })}
        </ul>
  );
}
