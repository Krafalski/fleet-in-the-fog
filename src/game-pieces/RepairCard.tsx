// The rescue dolphin and the player's streak repairs. Used in two places:
// on the end-of-day panel (only when a streak can be mended) and at the bottom of the fleet screen (always).
// There is no "no thanks" button: to skip a repair, the player just leaves it alone. The offer stays.
import { Creature } from '../art/Creature';
import { boatList } from '../rules/boatCards';
import type { RepairStock } from '../model/player';
import type { RepairOffer } from '../model/views';
import { cx } from '../ui/cx';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const count = (stock: RepairStock) => stock.ones + stock.threes; // each repair is one rescue dolphin

// "2 one-day, 1 three-day", or "none yet".
export function stockText(stock: RepairStock): string {
  const parts = [];
  if (stock.ones > 0) parts.push(`${stock.ones} one-day`);
  if (stock.threes > 0) parts.push(`${stock.threes} three-day`);
  return parts.length ? parts.join(', ') : 'none yet';
}

type Props = {
  repairs: RepairStock;
  offer: RepairOffer | null;
  nextRepairIn?: number | null; // days of play until the next repair; shown on the fleet screen (null: no more coming)
  wide?: boolean;          // fleet screen layout: dolphin on the left, text beside it
  onUse: () => void;
  repairedTo?: number | null; // right after a repair: the streak it was mended to
  earned?: string[];          // boats that repair earned (the mended streak can reach a new one)
};

export function RepairCard({ repairs, offer, nextRepairIn, wide = false, onUse, repairedTo, earned = [] }: Props) {
  // Just repaired: the same card says so (same size, so nothing on the screen jumps).
  if (repairedTo !== undefined && repairedTo !== null) return (
    <div className={cx('repair is-lit repair--done', wide && 'repair--wide')} role="status">
      <Creature kind="dolphin" size={2.4} label="Rescue dolphin" />
      <div className="repair__text">
        <strong>Streak repaired!</strong>
        <p>Your streak is back to {plural(repairedTo, 'day')}.</p>
        {earned.length > 0 && <p className="repair__earned">That earned you {boatList(earned)}! {earned.length > 1 ? "They're" : "It's"} in your Streak fleet.</p>}
        <span className="repair__check" aria-hidden="true">✓ Repaired</span>
      </div>
    </div>
  );
  return (
    // On the fleet screen the card glows gold whenever you have a repair on hand, like the golden Spyglass.
    <div className={cx('repair', wide && 'repair--wide', (offer || (wide && repairs.ones + repairs.threes > 0)) && 'is-lit')}>
      <Creature kind="dolphin" size={wide ? 1.6 : 2.4} label="Rescue dolphin" />
      <div className="repair__text">
        <strong>{offer ? 'Use streak repair?' : 'Streak repairs'}</strong>
        {offer ? (
          <p>
            You missed {plural(offer.missedDays, 'day')}. Repair will use {count(offer.cost)} of {plural(count(repairs), 'rescue dolphin')}.
          </p>
        ) : (
          <p>You have: {stockText(repairs)}</p>
        )}
        {typeof nextRepairIn === 'number' && <p>Next one in {plural(nextRepairIn, 'day')} of play</p>}
        {offer && <button type="button" className="primary-btn primary-btn--small" onClick={onUse}>Repair streak</button>}
      </div>
    </div>
  );
}
