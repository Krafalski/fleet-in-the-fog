// One earned card on the results: a picture on top (in a box of fixed height, so both cards' titles line up), then a title and a line under it. The whole card is a button
// that opens the fleet at that animal or boat. lit = earned with this game.
import type { ReactNode } from 'react';
import { cx } from '../../../ui/cx';

// The words on a card: the title, then one line. Shared with the boat card that flips (EarnedCards).
// sail: the phase of the flipping boat card's sail-out / sail-in (the CSS animates on data-sail).
// tag: a small label over the title, like "New boat".
export function EarnedText({ title, line, className, sail, tag }: { title: ReactNode; line: ReactNode; className?: string; sail?: string; tag?: string }) {
  return (
    <span className={cx('earned__text', className)} data-sail={sail}>
      {tag && <span className="earned__tag">{tag}</span>}
      <strong>{title}</strong>
      <span className="earned__line">{line}</span>
    </span>
  );
}

type Props = {
  art: ReactNode;
  title: ReactNode;
  line: ReactNode;
  lit?: boolean;
  still?: boolean;   // lit, but the art keeps still (is-still)
  variant?: 'animal';
  onOpen: () => void;
};

export function EarnedCard({ art, title, line, lit = false, still = false, variant, onOpen }: Props) {
  return (
    <button type="button" className={cx('earned__slot', 'earned__slot--tap', variant && `earned__slot--${variant}`, lit && 'is-lit', still && 'is-still')} onClick={onOpen}>
      <span className="earned__art">{art}</span>
      <EarnedText title={title} line={line} />
    </button>
  );
}
