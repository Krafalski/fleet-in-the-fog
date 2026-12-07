// The anchor marks: the big anchor under a ship, and the small one in the totals grid.
// The anchor from the icon set, drawn twice: a thick outline underneath so it reads on the water,
// then the anchor itself on top. exact = black anchor, near = white anchor.
import { cx } from '../ui/cx';
export function AnchorMark({ kind, size = 16 }: { kind: 'exact' | 'near'; size?: number }) {
  const shape = (
    <><circle cx="12" cy="5.3" r="2" /><line x1="12" y1="7.3" x2="12" y2="20" /><line x1="8.5" y1="10.8" x2="15.5" y2="10.8" /><path d="M5 13.5 Q5.5 20 12 20 Q18.5 20 19 13.5" /></>
  );
  return (
    <svg className={cx('anchor-mark', `anchor-mark--${kind}`)} viewBox="0 0 24 24" width={size} height={size} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="anchor-mark__edge" strokeWidth={5}>{shape}</g>
      <g className="anchor-mark__body" strokeWidth={2.4}>{shape}</g>
    </svg>
  );
}

// The anchor shape alone, small, for the totals grid. The white one gets a dark outline underneath (CSS) so it reads on light water.
export function MiniAnchor() {
  const shape = (
    <><circle cx="12" cy="5.3" r="2" /><line x1="12" y1="7.3" x2="12" y2="20" /><line x1="8.5" y1="10.8" x2="15.5" y2="10.8" /><path d="M5 13.5 Q5.5 20 12 20 Q18.5 20 19 13.5" /></>
  );
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="mini-anchor__edge">{shape}</g>
      <g className="mini-anchor__body">{shape}</g>
    </svg>
  );
}
