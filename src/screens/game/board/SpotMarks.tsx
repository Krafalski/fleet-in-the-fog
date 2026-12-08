import type { CSSProperties } from 'react';
import { AnchorMark } from '../../../art/Anchors';
import type { Spot } from '../../../model/ids';
import { cx } from '../../../ui/cx';
import { SPOT_WORDS } from '../gameWords';

// Marks under each ship, in the same order as the ships: black anchor = right ship, right spot.
// White anchor = right ship, wrong spot. Nothing = not in the fleet.
// They sit on the water, lined up with the spots, and drop in one at a time.
export function SpotMarks({ spots, reveal }: { spots: Spot[]; reveal: boolean }) {
  return (
    <div className="spot-marks" role="img" aria-label={spots.map((s, i) => `spot ${i + 1} ${SPOT_WORDS[s]}`).join(', ')}>
      {spots.map((s, i) => (
        <span key={i} className="spot-marks__cell">
          {s !== 'miss' && (
            <span className={cx('spot-anchor', reveal && 'is-revealing')} style={{ '--i': i } as CSSProperties}>
              <AnchorMark kind={s} size={22} />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
