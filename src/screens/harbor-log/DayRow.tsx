// One day in the Harbor log: the date, then a button for each game (or a note: Before launch, Coming soon).
// With the noon boards on, each day has a second row for its noon boards.
import { formatDate, weekdayLong, weekdayName } from '../../rules/dates';
import { MODES } from '../../rules/game';
import type { DailyMode, Mode } from '../../model/ids';
import type { DayResult } from '../../model/player';
import { cx } from '../../ui/cx';
import type { ReviewBoard, ReviewMode } from '../../rules/review';

export type Day = Record<DailyMode, DayResult | undefined>;
export type DayCard = {
  dateKey: string; day: Day | undefined; kind: 'none' | 'today' | 'open'; note: string | null;
  modes: DailyMode[]; // the games on this row: the Bay and the Open Sea, at midnight or at noon
  noon: boolean;
  reviewable: ReviewMode[]; // finished Open Sea games saved on this device: they get a Review button
};

// One line of a day card, like "Solved · 3".
function lineFor(result: DayResult | undefined): { text: string; done: boolean } {
  if (!result) return { text: 'Not played', done: false };
  if (result.status === 'lost') return { text: 'Slipped away', done: true };
  return { text: `Solved · ${result.guesses}`, done: true };
}

// onReview: a finished Open Sea game saved on this device gets a small Review button under it (Review with the pilot).
type Props = { card: DayCard; onPick: (dateKey: string, mode: Mode) => void; onReview?: (board: ReviewBoard) => void };

export function DayRow({ card, onPick, onReview }: Props) {
  return (
    <div key={card.dateKey} className={cx('day-row', `day-row--${card.kind}`, card.noon && 'day-row--noon')}>
      <div className="day-row__date">
        {card.noon ? <span className="day__weekday">Noon fleet</span> : (
          <>
            <span className="day__weekday">{weekdayLong(card.dateKey)}</span>
            <span className="day__date">{formatDate(card.dateKey, false)}</span>
          </>
        )}
      </div>
      {card.note ? (
        <span className="day-row__note">{card.note}</span>
      ) : (
        card.modes.map((m) => {
          const result = card.day?.[m];
          const line = lineFor(result);
          const state = !result ? 'open' : result.status === 'won' ? 'won' : 'lost';
          const game = (
            <button
              key={m}
              type="button"
              className={cx('day-game', `day-game--${state}`)}
              onClick={() => onPick(card.dateKey, m)}
              aria-label={`${weekdayName(card.dateKey)} ${formatDate(card.dateKey)}, ${MODES[m].label}${card.noon ? ' at noon' : ''}: ${line.text}`}
            >
              <b>{MODES[m].label}</b>
              <span>{state === 'won' ? `Solved · ${result!.guesses}` : state === 'lost' ? 'Slipped away' : 'Play →'}</span>
            </button>
          );
          const reviewMode = card.reviewable.find((r) => r === m);
          if (!onReview || !reviewMode) return game;
          return (
            <div key={m} className="day-game-cell">
              {game}
              <button type="button" className="day-game__review" onClick={() => onReview({ dateKey: card.dateKey, mode: reviewMode })}
                aria-label={`Review ${formatDate(card.dateKey)}, ${MODES[m].label}${card.noon ? ' at noon' : ''}, with the pilot`}>
                Review
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}
