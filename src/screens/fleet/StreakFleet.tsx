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
// The harbor: boats at 1.2× their old size, in staggered rows of 3 and 2 so each has room (Dec 17).
// On a harbor narrower than HARBOR_W (small phones), the boats close up sideways so none are cut off.
const HARBOR_W = 362;
const HARBOR_SPOT: Record<string, { x: number; y: number }> = {
  // Staggered rows of 3 and 2, in the order the boats are earned (reading order), each nudged a little so the
  // harbor looks moored, not gridded. The ghost ship rides alone at the bottom.
  paper: { x: 19, y: 13 }, kayak: { x: 147, y: 12 }, rowboat: { x: 260, y: 13 },
  canoe: { x: 89, y: 79 }, raft: { x: 199, y: 80 },
  gondola: { x: 27, y: 149 }, outrigger: { x: 137, y: 147 }, houseboat: { x: 264, y: 149 },
  catamaran: { x: 88, y: 216 }, ferry: { x: 200, y: 217 },
  lightship: { x: 25, y: 283 }, paddle: { x: 142, y: 284 }, cargo: { x: 266, y: 285 },
  longship: { x: 78, y: 352 }, pirate: { x: 205, y: 352 },
  icebreaker: { x: 22, y: 419 }, submarine: { x: 149, y: 421 }, tallship: { x: 258, y: 420 },
  liner: { x: 86, y: 489 }, galleon: { x: 203, y: 488 },
  ghost: { x: 143, y: 556 },
};

export type Colorway = { look: BoatLook; label: string; earned: boolean; need?: string };

type Props = {
  badges: Badge[]; next?: string | null; streak: number; bestStreak?: number; wins: Wins;
  picked: string; current: Badge; detail: BoatDetail; colorways: Colorway[];
  describe: (badge: Badge) => BoatDetail; lookOf: (kind: string) => BoatLook; unlocked: (kind: string) => number;
  onTapBoat: (kind: string) => void; onChooseLook: (kind: string, look: BoatLook) => void;
  scrollHere?: boolean; // opened at a boat: jump so this section's heading is at the top
};

export function StreakFleet({ badges, next = null, streak, bestStreak = 0, wins, picked, current, detail, colorways, describe, lookOf, unlocked, onTapBoat, onChooseLook, scrollHere = false }: Props) {
  const headRef = useScrollTo<HTMLElement>(scrollHere);
  return (
    <>
      <header ref={headRef} id="fleet-boats" className="fleet__section-head">
        <h2>Streak fleet</h2>
        <Description>Every boat comes in a Bay look and an Open Sea look, each earned with wins in that game.</Description>
        {/* Two lines, a little bigger (Karo, Dec 24): the streak now and at its best, then the wins in each game. */}
        <p className="fleet__counts">
          <span className="fleet__counts-row"><span>Days at sea: <b>{streak}</b></span><span>Best: <b>{Math.max(bestStreak, streak)}</b></span></span>
          <span className="fleet__counts-row"><span>Bay wins: <b>{wins.bay}</b></span><span>Open Sea wins: <b>{wins.sea}</b></span></span>
        </p>
      </header>
      <div className="harbor">
        {badges.map((badge) => {
          const d = describe(badge);
          const spot = HARBOR_SPOT[badge.kind];
          return (
            <button
              key={badge.kind}
              type="button"
              className={cx('harbor__boat', d.got && 'is-earned', badge.kind === next && 'is-next')}
              data-kind={badge.kind}
              aria-pressed={badge.kind === picked}
              style={{ left: `calc(50% - 38px + ${spot.x + 38 - HARBOR_W / 2} * min(1px, 100cqw / ${HARBOR_W}))`, top: spot.y }}
              onClick={() => onTapBoat(badge.kind)}
              aria-label={`${d.name}, ${d.how}, ${d.got ? 'earned' : badge.kind === next ? 'the next boat to earn' : 'not yet earned'}${unlocked(badge.kind) > 1 ? ', double tap to change its look' : ''}`}
            >
              <Boat kind={badge.kind as BadgeKind} look={lookOf(badge.kind)} size={1.68} />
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
