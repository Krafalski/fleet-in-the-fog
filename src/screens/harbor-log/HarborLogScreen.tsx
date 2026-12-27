// The Harbor log: past puzzles, one week at a time. Each day has its own Bay and Open Sea buttons, saying how
// each went (Solved · 3, Slipped away, Play →). Days before launch and days still to come say so instead.
import { useEffect, useState } from 'react';
import { api } from '../../data/api';
import { addDays, formatDate, weekStart } from '../../rules/dates';
import { LAUNCH_DATE, MODE_LIST, NOON_ON, isCurrentBoard, noonOpen } from '../../rules/game';
import { DayRow } from './DayRow';
import { canReview } from '../../rules/review';
import type { ReviewBoard, ReviewMode } from '../../rules/review';
import type { DayCard, Day } from './DayRow';
import { PillGroup } from '../../ui/PillGroup';
import type { DailyMode, Mode } from '../../model/ids';
import { cx } from '../../ui/cx';

// The top bar is App's (the same one on every screen); this screen starts under it.
type Props = { today: string; onPick: (dateKey: string, mode: Mode) => void; onReview?: (board: ReviewBoard) => void };


export function HarborLogScreen({ today, onPick, onReview }: Props) {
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
  // saved: the finished Open Sea games whose boards are saved on this device ('<day>:<mode>'): only these can be
  // reviewed (a day played on another device has a result here but no board).
  const [page, setPage] = useState<{ week: string; results: Record<string, Day>; saved: Set<string> }>({ week: thisWeek, results: {}, saved: new Set() });

  const days = Array.from({ length: 7 }, (_, i) => addDays(page.week, i));

  useEffect(() => {
    let cancelled = false;
    const keys = Array.from({ length: 7 }, (_, i) => addDays(week, i));
    const reviewModes = [...MODE_LIST, ...MODE_LIST.map((m) => `${m}-noon` as const)].filter(canReview);
    const boards = keys.flatMap((k) => reviewModes.map((m) => ({ dateKey: k, mode: m })));
    Promise.all([
      Promise.all(keys.map((k) => api.loadDay(k))),
      Promise.all(boards.map((b) => api.loadGame(b.dateKey, b.mode))),
    ]).then(([found, games]) => {
      if (cancelled) return;
      const saved = new Set(boards.filter((_, i) => games[i].status !== 'playing').map((b) => `${b.dateKey}:${b.mode}`));
      setPage({ week, results: Object.fromEntries(keys.map((k, i) => [k, found[i]])), saved });
    });
    return () => { cancelled = true; };
  }, [week]);

  const cards = days
    // Each day; with the noon boards on, a second row for them under it (one that hasn't opened yet says so).
    .flatMap((dateKey) => (NOON_ON ? [{ dateKey, noon: false }, { dateKey, noon: true }] : [{ dateKey, noon: false }]))
    .map(({ dateKey, noon }) => {
      const day = page.results[dateKey];
      const future = dateKey > today;
      const tooEarly = dateKey < LAUNCH_DATE;
      const notYet = noon && !future && !noonOpen(dateKey);
      const playable = !future && !tooEarly && !notYet;
      const kind: DayCard['kind'] = !playable ? 'none' : isCurrentBoard(dateKey, noon ? 'easy-noon' : 'easy', today) ? 'today' : 'open';
      const note = future ? 'Coming soon' : tooEarly ? 'Before launch' : notYet ? 'Opens at noon' : null;
      const modes = noon ? MODE_LIST.map((m) => `${m}-noon` as const) : MODE_LIST;
      // "Unsolved": a day with a game you haven't finished yet. A game that slipped away is final (only the first
      // result counts), so it doesn't keep a day here forever.
      const toPlay = modes.some((m) => day?.[m] === undefined);
      const reviewable = modes.filter((m: DailyMode): m is ReviewMode => canReview(m) && page.saved.has(`${dateKey}:${m}`));
      return { dateKey, day, kind, note, playable, toPlay, modes, noon, reviewable };
    })
    .filter((card) => !onlyUnsolved || (card.playable && card.toPlay));

  return (
    <main className="screen log">
      <header className="screen-head">
        <div>
          <h2>Harbor log</h2>
          <p>Every day's fleet</p>
        </div>
      </header>

      <div className="log__filters">
        <PillGroup label="Show" value={onlyUnsolved ? 'unsolved' : 'all'} onChange={(v) => setOnlyUnsolved(v === 'unsolved')}
          options={[{ value: 'all', label: 'All' }, { value: 'unsolved', label: 'Unsolved' }]} />
        <div className="pills">
          <button type="button" onClick={() => goToWeek(thisWeek)} disabled={week === thisWeek}>This week</button>
        </div>
      </div>

      <div className="log__week">
        <button type="button" className="icon-btn" aria-label="Previous week" onClick={() => goToWeek(addDays(week, -7))} disabled={week <= firstWeek}>←</button>
        <div key={week} className={cx('log__range', turn && 'is-turning')}>{formatDate(week, false)} – {formatDate(addDays(week, 6))}</div>
        <button type="button" className="icon-btn" aria-label="Next week" onClick={() => goToWeek(addDays(week, 7))} disabled={week >= thisWeek}>→</button>
      </div>

      {/* One row per day, with its own Bay and Open Sea buttons: tap exactly the game you want. */}
      <div key={page.week} className="log__list" data-turn={turn || undefined}>
        {cards.map((card) => (
          <DayRow key={`${card.dateKey}${card.noon ? ':noon' : ''}`} card={card} onPick={onPick} onReview={onReview} />
        ))}
      </div>
      {cards.length === 0 && <p className="log__empty">All clear this week. Every fleet found.</p>}
    </main>
  );
}
