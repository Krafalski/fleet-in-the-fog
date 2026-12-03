// Past puzzles, one week at a time. Each day shows how Easy and Hard went.
// Tapping a day opens: Easy if neither was played, the unplayed one if only one was, Hard if both were.
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { DayResult } from '../api';
import { CloseButton } from '../components/TopBar';
import { addDays, formatDate, weekStart, weekdayLong, weekdayName } from '../game/dates';
import { LAUNCH_DATE, MODES, MODE_LIST } from '../game/game';
import type { DailyMode, Mode } from '../game/game';

type Props = { today: string; onPick: (dateKey: string, mode: Mode) => void; onClose: () => void };
type Day = Record<DailyMode, DayResult | undefined>;

// One line of a day card, like "Solved · 3".
function lineFor(result: DayResult | undefined): { text: string; done: boolean } {
  if (!result) return { text: 'Not played', done: false };
  if (result.status === 'lost') return { text: 'Slipped away', done: true };
  return { text: `Solved · ${result.guesses}`, done: true };
}

export function HarborLog({ today, onPick, onClose }: Props) {
  const thisWeek = weekStart(today);
  const firstWeek = weekStart(LAUNCH_DATE);
  const [week, setWeek] = useState(thisWeek);
  // Which way the last page turn went, so the new week slides in from that side.
  const [turn, setTurn] = useState<'next' | 'prev' | null>(null);
  const goToWeek = (next: string) => {
    if (next === week) return;
    setTurn(next > week ? 'next' : 'prev');
    setWeek(next);
  };
  const [onlyUnsolved, setOnlyUnsolved] = useState(false);
  // The page on show: a week plus its results. A new week appears once its results are in, so a page never
  // slides in saying "Play →" and then changes its mind.
  const [page, setPage] = useState<{ week: string; results: Record<string, Day> }>({ week: thisWeek, results: {} });

  const days = Array.from({ length: 7 }, (_, i) => addDays(page.week, i));

  useEffect(() => {
    let cancelled = false;
    const keys = Array.from({ length: 7 }, (_, i) => addDays(week, i));
    Promise.all(keys.map((k) => api.loadDay(k))).then((found) => {
      if (!cancelled) setPage({ week, results: Object.fromEntries(keys.map((k, i) => [k, found[i]])) });
    });
    return () => { cancelled = true; };
  }, [week]);

  const cards = days
    .map((dateKey) => {
      const day = page.results[dateKey];
      const future = dateKey > today;
      const tooEarly = dateKey < LAUNCH_DATE;
      const playable = !future && !tooEarly;
      const kind = !playable ? 'none' : dateKey === today ? 'today' : 'open';
      const note = future ? 'Coming soon' : tooEarly ? 'Before launch' : null;
      // "Unsolved": a day with a game you haven't finished yet. A game that slipped away is final (only the first
      // result counts), so it doesn't keep a day here forever.
      const toPlay = MODE_LIST.some((m) => day?.[m] === undefined);
      return { dateKey, day, kind, note, playable, toPlay };
    })
    .filter((card) => !onlyUnsolved || (card.playable && card.toPlay));

  return (
    <main className="screen log">
      {/* The ✕ stays at the top right while you scroll. */}
      <div className="sticky-close"><CloseButton label="Close harbor log" onClick={onClose} /></div>
      <header className="screen-head">
        <div>
          <h1>Harbor log</h1>
          <p>Every day's fleet</p>
        </div>
      </header>

      <div className="log__filters">
        <div className="pills">
          <button type="button" className={!onlyUnsolved ? 'is-on' : undefined} aria-pressed={!onlyUnsolved} onClick={() => setOnlyUnsolved(false)}>All</button>
          <button type="button" className={onlyUnsolved ? 'is-on' : undefined} aria-pressed={onlyUnsolved} onClick={() => setOnlyUnsolved(true)}>Unsolved</button>
        </div>
        <div className="pills">
          <button type="button" onClick={() => goToWeek(thisWeek)} disabled={week === thisWeek}>This week</button>
        </div>
      </div>

      <div className="log__week">
        <button type="button" className="icon-btn" aria-label="Previous week" onClick={() => goToWeek(addDays(week, -7))} disabled={week <= firstWeek}>←</button>
        <div key={week} className={`log__range${turn ? ' log__range--turn' : ''}`}>{formatDate(week, false)} – {formatDate(addDays(week, 6))}</div>
        <button type="button" className="icon-btn" aria-label="Next week" onClick={() => goToWeek(addDays(week, 7))} disabled={week >= thisWeek}>→</button>
      </div>

      {/* One row per day, with its own Bay and Open Sea buttons: tap exactly the game you want. */}
      <div key={page.week} className={`log__list${turn ? ` log__list--turn-${turn}` : ''}`}>
        {cards.map((card) => (
          <div key={card.dateKey} className={`day-row day-row--${card.kind}`}>
            <div className="day-row__date">
              <span className="day__weekday">{weekdayLong(card.dateKey)}</span>
              <span className="day__date">{formatDate(card.dateKey, false)}</span>
            </div>
            {card.note ? (
              <span className="day-row__note">{card.note}</span>
            ) : (
              MODE_LIST.map((m) => {
                const result = card.day?.[m];
                const line = lineFor(result);
                const state = !result ? 'open' : result.status === 'won' ? 'won' : 'lost';
                return (
                  <button
                    key={m}
                    type="button"
                    className={`day-game day-game--${state}`}
                    onClick={() => onPick(card.dateKey, m)}
                    aria-label={`${weekdayName(card.dateKey)} ${formatDate(card.dateKey)}, ${MODES[m].label}: ${line.text}`}
                  >
                    <b>{MODES[m].label}</b>
                    <span>{state === 'won' ? `Solved · ${result!.guesses}` : state === 'lost' ? 'Slipped away' : 'Play →'}</span>
                  </button>
                );
              })
            )}
          </div>
        ))}
      </div>
      {cards.length === 0 && <p className="log__empty">All clear this week. Every fleet found.</p>}
    </main>
  );
}
