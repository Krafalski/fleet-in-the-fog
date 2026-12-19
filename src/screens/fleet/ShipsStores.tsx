// Ship's stores: the helpers you carry. Streak repairs for a missed day, and golden Spyglasses for the Open Sea
// (gold while there are free ones left, plain once they're used up; the drawing stays in color).
import { Spyglass } from '../../art/Spyglass';
import { InfoCard } from '../../ui/InfoCard';
import { RepairCard } from '../../game-pieces/RepairCard';
import { GOLDEN_PER_BOAT, SPYGLASS_COST } from '../../rules/game';
import type { RepairStock } from '../../model/player';
import type { RepairDone, RepairOffer } from '../../model/views';
import { Description } from '../../game-pieces/Description';

type Props = { repairs: RepairStock; offer: RepairOffer | null; nextRepairIn?: number | null; onUseRepair: () => void;
  repairDone?: RepairDone | null; golden: number; showSpyglass: boolean; repairsDone?: boolean };

// After the first 60 days played, repairs retire (rules/repairs.ts): their card goes, and any left became golden Spyglasses.
export function ShipsStores({ repairs, offer, nextRepairIn, onUseRepair, repairDone, golden, showSpyglass, repairsDone = false }: Props) {
  return (
    <>
      <header id="fleet-stores" className="fleet__section-head">
        <h2>Ship's stores</h2>
        <Description>{repairsDone ? 'Helpers you carry with you: Spyglasses for the Open Sea.'
          : 'Helpers you carry with you: repairs for a missed day, and Spyglasses for the Open Sea.'}</Description>
      </header>
      {!repairsDone && (
        <RepairCard repairs={repairs} offer={offer} nextRepairIn={nextRepairIn} wide onUse={onUseRepair}
          repairedTo={repairDone ? repairDone.streak : undefined} earned={repairDone?.boats} />
      )}
      {showSpyglass && (
        <InfoCard variant="spyglass" lit={golden > 0} art={<Spyglass size={1.3} />}
          title={golden > 0 ? `Golden Spyglass · ${golden} left` : 'Spyglass'}
          line={golden > 0
            ? `Free to use on the Open Sea: spots a ship in the right place and adds nothing to your score. You earn ${GOLDEN_PER_BOAT} with every new boat.`
            : `No golden ones left, so each Spyglass adds ${SPYGLASS_COST} to your score. You earn ${GOLDEN_PER_BOAT} golden ones with every new boat.`} />
      )}
    </>
  );
}
