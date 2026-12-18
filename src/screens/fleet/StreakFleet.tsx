// The streak fleet: the harbor with every boat in its place, and the chosen boat's card with its looks.
// One tap on a boat shows its card; a quick second tap switches it to its next earned look.
import { Boat } from '../../art/Boat';
import type { BoatDetail } from './fleetTypes';
import type { BadgeKind } from '../../model/ids';
import type { Badge, Wins, BoatLook } from '../../model/fleet';
import { Description } from '../../game-pieces/Description';
import { useScrollTo } from '../../ui/useScrollTo';
import { cx } from '../../ui/cx';

// Where each boat sits in the harbor (pixels from the top-left of the 362 x 430 panel).
// These never change, so a player's fleet fills in the same way every time.
// The boats are placed on a 362px-wide harbor; the harbor itself fills the column, with that layout centered in it.
const HARBOR_W = 362;
const HARBOR_SPOT: Record<string, { x: number; y: number }> = {
  paper: { x: 150, y: 88 },
  rowboat: { x: 50, y: 98 },
  canoe: { x: 244, y: 103 },
  raft: { x: 100, y: 7 },
  gondola: { x: 142, y: 261 },
  houseboat: { x: 58, y: 271 },
  ferry: { x: 12, y: 16 },
  lightship: { x: 280, y: 187 },
  paddle: { x: 8, y: 180 },
  cargo: { x: 104, y: 346 },
  longship: { x: 184, y: 21 },
  pirate: { x: 278, y: 10 },
  icebreaker: { x: 190, y: 175 },
  submarine: { x: 240, y: 275 },
  kayak: { x: 96, y: 191 },      // day 2: right under the paper boat and rowboat
  liner: { x: 188, y: 359 },
  galleon: { x: 276, y: 350 },
  ghost: { x: 14, y: 354 },
  // The bottom row (3 boats, so the rows keep alternating 4, 3, 4, 3, 4, 3)
  outrigger: { x: 52, y: 438 },
  catamaran: { x: 146, y: 444 },
  tallship: { x: 242, y: 436 },
};

export type Colorway = { look: BoatLook; label: string; earned: boolean; need?: string };

type Props = {
  badges: Badge[]; next?: string | null; streak: number; wins: Wins;
  picked: string; current: Badge; detail: BoatDetail; colorways: Colorway[];
  describe: (badge: Badge) => BoatDetail; lookOf: (kind: string) => BoatLook; unlocked: (kind: string) => number;
  onTapBoat: (kind: string) => void; onChooseLook: (kind: string, look: BoatLook) => void;
  scrollHere?: boolean; // opened at a boat: jump so this section's heading is at the top
};

export function StreakFleet({ badges, next = null, streak, wins, picked, current, detail, colorways, describe, lookOf, unlocked, onTapBoat, onChooseLook, scrollHere = false }: Props) {
  const headRef = useScrollTo<HTMLElement>(scrollHere);
  return (
    <>
      <header ref={headRef} id="fleet-boats" className="fleet__section-head">
        <h2>Streak fleet</h2>
        <Description>Every boat comes in a Bay look and an Open Sea look. Each one needs wins in that game and a streak.</Description>
        <p className="fleet__counts"><span>Days at sea: <b>{streak}</b></span><span>Bay wins: <b>{wins.bay}</b></span><span>Open Sea wins: <b>{wins.sea}</b></span></p>
      </header>
      <div className="harbor">
        {badges.map((badge) => {
          const d = describe(badge);
          const spot = HARBOR_SPOT[badge.kind];
          return (
            <button
              key={badge.kind}
              type="button"
              className={cx('harbor__boat', badge.kind === next && 'is-next')}
              aria-pressed={badge.kind === picked}
              style={{ left: `calc(50% - ${HARBOR_W / 2}px + ${spot.x}px)`, top: spot.y }}
              onClick={() => onTapBoat(badge.kind)}
              aria-label={`${d.name}, ${d.how}, ${d.got ? 'earned' : badge.kind === next ? 'the next boat to earn' : 'not yet earned'}${unlocked(badge.kind) > 1 ? ', double tap to change its look' : ''}`}
            >
              <Boat kind={badge.kind as BadgeKind} look={lookOf(badge.kind)} size={1.4} />
            </button>
          );
        })}
      </div>

      {(
        <section className="fleet__detail" aria-live="polite" aria-label="Chosen boat">
          <div className="fleet__detail-top">
            <div className="fleet__icon fleet__icon--big"><Boat kind={current.kind as BadgeKind} look={lookOf(current.kind)} size={1.7} /></div>
            <div>
              <div className="fleet__name">{detail.name}</div>
              <div className="fleet__how">{detail.how}</div>
              <p className="fleet__note">{detail.note}</p>
              <p className={cx('fleet__status', detail.got && 'is-earned')}>{detail.status}</p>
            </div>
          </div>
          {unlocked(current.kind) > 1 && <p className="fleet__tip">Tap an earned look below (or double tap the boat in the harbor) to choose which one sails in your harbor.</p>}
          {colorways.length > 0 && (
            <div className={cx('fleet__years', current.days !== null && 'fleet__years--four')}>
              {colorways.map((c) => (
                <button key={c.look} type="button" disabled={!c.earned}
                  className={cx(!c.earned && 'is-waiting')}
                  aria-pressed={c.look === lookOf(current.kind)} onClick={() => onChooseLook(current.kind, c.look)}>
                  <Boat kind={current.kind as BadgeKind} look={c.earned ? c.look : 'locked'} /><span>{c.label}</span>
                  {/* Wins on one line, the streak on the next, so neither splits in the middle. */}
                  {c.need && <small>{c.need.split(' · ').map((part, i) => <span key={i} className="fleet__need-line">{part}</span>)}</small>}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
