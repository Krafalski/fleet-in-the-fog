import type { CSSProperties } from 'react';
import { MiniAnchor } from '../../../art/Anchors';
import type { Feedback } from '../../../model/game';
import { cx } from '../../../ui/cx';

// Feedback dots in a fixed grid: filled = right ship, right spot. Ring = right ship, wrong spot.
// On the newest row they light up one at a time.
export function Pegs({ feedback, slots, reveal }: { feedback: Feedback | null; slots: number; reveal: boolean }) {
  const label = feedback ? `${feedback.exact} right spot, ${feedback.near} wrong spot` : 'No feedback yet';
  const pegs = [];
  for (let i = 0; i < slots; i++) {
    const kind = !feedback ? 'blank' : i < feedback.exact ? 'exact' : i < feedback.exact + feedback.near ? 'near' : 'miss';
    const style = { '--i': i } as CSSProperties; // read by the CSS to delay each dot a little more
    // Right ship, right spot = small black anchor. Right ship, wrong spot = small white anchor. Otherwise a tiny dot.
    pegs.push(kind === 'exact' || kind === 'near'
      ? <span key={i} className={cx('mini-anchor', `mini-anchor--${kind}`, reveal && 'is-revealing')} style={style}><MiniAnchor /></span>
      : <span key={i} className={cx('peg', `peg--${kind}`)} style={style} />);
  }
  return <div className={cx('pegs', slots > 4 && 'pegs--wide')} role="img" aria-label={label}>{pegs}</div>;
}
