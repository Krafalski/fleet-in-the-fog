// The Bay galleon's treasure (docs/mockups/galleon-treasure.html): when the rose gold galleon arrives on its results
// card, a little chest slides off its stern (the left end, where its tall castle is), tips into the water, opens, and gold and silver coins, a pearl, coral
// and sea glass tumble out and settle on the waves. Once, then everything rests. Drawn over the boat's picture and
// hidden from screen readers (the card's words say what was earned). With reduced motion it shows the settled scene.
import type { CSSProperties } from 'react';
import { CoinDrawing, LoosePearlDrawing, OpeningChestDrawing, TreasureDrawing } from '../../../art/Treasures';

// What tumbles out, in the order it lands, from the chest outward.
const SPILL = [
  <CoinDrawing key="g1" metal="gold" size={13} />,
  <LoosePearlDrawing key="p" size={10} />,
  <CoinDrawing key="s1" metal="silver" size={13} />,
  <TreasureDrawing key="c" kind="coral" size={14} />,
  <CoinDrawing key="g2" metal="gold" size={13} />,
  <TreasureDrawing key="gl" kind="glass" size={13} />,
  <CoinDrawing key="s2" metal="silver" size={13} />,
];

export function TreasureSpill() {
  return (
    <span className="treasure-spill" aria-hidden="true">
      <span className="treasure-spill__chest"><OpeningChestDrawing size={20} /></span>
      {SPILL.map((art, i) => <span key={i} className="treasure-spill__item" style={{ '--i': i } as CSSProperties}>{art}</span>)}
    </span>
  );
}
