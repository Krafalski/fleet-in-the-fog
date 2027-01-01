// The two boards, side by side: yours (your real rows) and the helper's (its rows, or empty while it thinks).
// Once a row's clues are in, each ship shows what's now certain: it glows where its spot is known, has a softer mark
// where it's surely in the fleet, and shows a slash where it's ruled out.
// Side by side when there's room; stacked on a phone held upright.
// On a row step the helper's board copies your rows, softer, then adds its own pick for the row after, dashed, with a
// line saying what kind of row it is (rules/nextRow.ts). Your rows can be tapped to go to their step, and a game with
// hints shows them at the end of each row.
import { Boat } from '../../art/Boat';
import { Pegs } from '../../game-pieces/Pegs';
import { SHIP_KINDS, SHIP_NAMES } from '../../rules/ships';
import { knownLine, slotMarks } from '../../rules/solver/knowledge';
import type { ReviewRow } from '../../rules/solver/fromGame';
import { HintSlots } from '../../game-pieces/HintSlots';
import type { HintCount } from '../../rules/hintCount';
import { cx } from '../../ui/cx';

type Side = 'you' | 'helper';
type Props = {
  yourRows: ReviewRow[]; helperRows: ReviewRow[]; // a helper's row with no ships yet is still being worked out
  helperTitle: string; slots: number;
  step?: number;      // the row being looked at: outlined, with later rows softer and their numbers not shown yet
  helperCopies?: number;       // a row step: the helper's first rows are copies of yours, and the one after is its pick
  helperLine?: string | null;  // under the helper's pick: what kind of row it is
  hints?: HintCount[] | null;  // the hints used on each row, when the game used any
  onYourRow?: (row: number) => void; // tap one of your rows to go to its step
};

export function TrainingBoards({ yourRows, helperRows, helperTitle, slots, step, helperCopies, helperLine, hints, onYourRow }: Props) {
  return (
    <div className="training-boards">
      <ReviewBoard side="you" title="You" step={step} slots={slots} rows={yourRows} hints={hints} onRow={onYourRow} />
      <ReviewBoard side="helper" title={helperTitle} step={helperCopies === undefined ? step : undefined} slots={slots}
        rows={helperRows} hints={hints} copies={helperCopies} line={helperLine} />
    </div>
  );
}

type BoardProps = {
  side: Side; title: string; rows: ReviewRow[]; slots: number; step?: number;
  hints?: HintCount[] | null; onRow?: (row: number) => void; copies?: number; line?: string | null;
};

function ReviewBoard({ side, title, rows, slots, step, hints, onRow, copies, line }: BoardProps) {
  return (
    <section className={`review-board review-board--${side}`} aria-label={title}>
      {/* "Possible fleets left" heads the column once, so each row holds only its number in a fixed width. */}
      <div className="review-board__head">
        <h3 className="review-board__title">{title}</h3>
        <span className="review-board__left-head" aria-hidden="true">Possible fleets left</span>
      </div>
      <ol className="review-board__rows">
        {rows.map((row, i) => {
          const nextRow = step === undefined ? -1 : step + 1;
          const later = step !== undefined && i > step;
          const after = later ? null : row.after; // a later row's marks wait until you step to it
          // ...but the row right after shows its fleets left, to set beside the helper's next row.
          const left = later && i !== nextRow ? null : row.after;
          const marks = row.ships && after ? slotMarks(after.known, row.ships) : null;
          const isNext = copies !== undefined && i === copies;
          return (
            <li key={i} className={cx('review-row', step !== undefined && i === step && 'is-step', later && 'is-later',
              copies !== undefined && i < copies && 'is-copy', isNext && 'is-next')}>
              {/* The whole row is the button's target; it sits under the hint slots, which have their own. */}
              {onRow && step !== i && <button type="button" className="review-row__go" onClick={() => onRow(i)} aria-label={`Go to Row ${i + 1}`} />}
              <span className="review-row__n">{i + 1}</span>
              {row.ships && (
                <span className="visually-hidden">
                  {row.ships.map((ship) => SHIP_NAMES[SHIP_KINDS[ship]]).join(', ')}. {after && knownLine(after.known)}
                </span>
              )}
              <span className="review-row__sea" aria-hidden="true">
                {Array.from({ length: slots }, (_, j) => (
                  <span key={j} className={cx('review-row__slot', marks?.[j] && `is-${marks[j]}`)}>
                    {row.ships ? <Boat kind={SHIP_KINDS[row.ships[j]]} size={0.6} /> : null}
                  </span>
                ))}
              </span>
              <Pegs feedback={row.feedback} slots={slots} reveal={false} />
              <span className="review-row__left">{leftText(left?.left ?? null, !!left && row.feedback?.exact === slots)}</span>
              {hints && <HintSlots count={hints[i] ?? { lookouts: 0, spyglasses: 0 }} />}
            </li>
          );
        })}
      </ol>
      {line && <p className="review-board__line">{line}</p>}
    </section>
  );
}

// The fleets-left column: "58" (read out as "58 fleets left"), or "found" on the row that is the fleet.
function leftText(left: number | null, found: boolean) {
  if (found) return 'found';
  if (left === null) return '—';
  return <>{left.toLocaleString('en-US')}<span className="visually-hidden"> fleets left</span></>;
}
