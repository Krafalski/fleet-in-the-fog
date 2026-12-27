// The two boards, side by side: yours (your real rows) and the helper's (its rows, or empty while it thinks).
// Once a row's clues are in, each ship shows what's now certain: it glows where its spot is known, has a softer mark
// where it's surely in the fleet, and dims where it's ruled out.
// look 'ships' shows boats; 'anchors' shows only the anchors and a two-part bar (fleets left, spots locked in),
// so nothing is given away. Side by side when there's room; stacked on a phone held upright.
import type { CSSProperties } from 'react';
import { infoGained } from '../../rules/solver/fleets';
import { Boat } from '../../art/Boat';
import { Pegs } from '../../game-pieces/Pegs';
import { SHIP_KINDS, SHIP_NAMES } from '../../rules/ships';
import { knownLine, slotMarks } from '../../rules/solver/knowledge';
import type { ReviewRow } from '../../rules/solver/fromGame';
import { cx } from '../../ui/cx';

type Side = 'you' | 'helper';
type Props = {
  yourRows: ReviewRow[]; helperRows: ReviewRow[]; // a helper's row with no ships yet is still being worked out
  helperTitle: string; slots: number;
  step?: number;      // the row being looked at: outlined, with later rows softer and their numbers not shown yet
  look?: 'ships' | 'anchors';
};

export function TrainingBoards({ yourRows, helperRows, helperTitle, slots, step, look = 'ships' }: Props) {
  return (
    <div className="training-boards">
      <ReviewBoard side="you" title="You" look={look} step={step} slots={slots} rows={yourRows} />
      <ReviewBoard side="helper" title={helperTitle} look={look} step={step} slots={slots} rows={helperRows} />
    </div>
  );
}

type BoardProps = { side: Side; title: string; rows: ReviewRow[]; slots: number; step?: number; look: 'ships' | 'anchors' };

function ReviewBoard({ side, title, rows, slots, step, look }: BoardProps) {
  return (
    <section className={`review-board review-board--${side}`} aria-label={title}>
      {/* "Possible fleets left" heads the column once, so each row holds only its number in a fixed width. */}
      <div className="review-board__head">
        <h3 className="review-board__title">{title}</h3>
        <span className="review-board__left-head" aria-hidden="true">Possible fleets left</span>
      </div>
      <ol className="review-board__rows">
        {rows.map((row, i) => {
          const later = step !== undefined && i > step;
          const after = later ? null : row.after; // a later row's numbers wait until you step to it
          const marks = row.ships && after ? slotMarks(after.known, row.ships) : null;
          return (
            <li key={i} className={cx('review-row', step !== undefined && i === step && 'is-step', later && 'is-later')}>
              <span className="review-row__n">{i + 1}</span>
              {look === 'ships' && row.ships && (
                <span className="visually-hidden">
                  {row.ships.map((ship) => SHIP_NAMES[SHIP_KINDS[ship]]).join(', ')}. {after && knownLine(after.known)}
                </span>
              )}
              {look === 'ships' && (
                <span className="review-row__sea" aria-hidden="true">
                  {Array.from({ length: slots }, (_, j) => (
                    <span key={j} className={cx('review-row__slot', marks?.[j] && `is-${marks[j]}`)}>
                      {row.ships ? <Boat kind={SHIP_KINDS[row.ships[j]]} size={0.6} /> : null}
                    </span>
                  ))}
                </span>
              )}
              <Pegs feedback={row.feedback} slots={slots} reveal={false} />
              {look === 'anchors' && <RowBars after={after} slots={slots} />}
              <span className="review-row__left">{leftText(after?.left ?? null, !!after && row.feedback?.exact === slots)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// The fleets-left column: "58" (read out as "58 fleets left"), or "found" on the row that is the fleet.
function leftText(left: number | null, found: boolean) {
  if (found) return 'found';
  if (left === null) return '—';
  return <>{left.toLocaleString('en-US')}<span className="visually-hidden"> fleets left</span></>;
}

// The two-part bar (no spoilers): how far the clues have narrowed the fleets, and how many spots are known.
function RowBars({ after, slots }: { after: ReviewRow['after']; slots: number }) {
  const fill = (share: number) => ({ '--fill': `${Math.round(share * 100)}%` }) as CSSProperties;
  const known = after ? after.known.spots.filter((s) => s !== null).length : 0;
  return (
    <span className="review-row__bars" aria-hidden="true">
      <span className="review-row__bar review-row__bar--left" style={fill(after ? infoGained(after.left, slots) : 0)} />
      <span className="review-row__bar review-row__bar--locked" style={fill(known / slots)} />
    </span>
  );
}
