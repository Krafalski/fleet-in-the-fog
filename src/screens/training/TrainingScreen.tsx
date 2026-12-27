// Review with the pilot: a finished Open Sea game, step by step, next to a helper (docs/TRAINING-PLAN.md).
// Opened from the results' This game card or a Harbor log row; Back returns there.
// The screen only shows: the state comes from useTraining, and each step's parts are their own components.
// Placeholders ([…] and —) stand where the numbers and words will go.
import { useEffect, useRef } from 'react';
import { CompareGuesses } from './CompareGuesses';
import { EndCard } from './EndCard';
import { HelperPick } from './HelperPick';
import { TreasureChest } from './TreasureShelf';
import { RowNotes } from './RowNotes';
import { StepBar } from './StepBar';
import { SummaryCard } from './SummaryCard';
import { TrainingBoards } from './TrainingBoards';
import { useTraining, type HelperGame, type Training, type Who } from './hooks/useTraining';
import { helperName, stepLabel } from '../../rules/review';
import type { ReviewBoard, ReviewStep } from '../../rules/review';
import { emptyRows, type ReviewRow } from '../../rules/solver/fromGame';
import { slotsOf } from '../../rules/reducer';
import { cx } from '../../ui/cx';

type Props = { board: ReviewBoard; backLabel: string; onBack: () => void };

export function TrainingScreen({ board, backLabel, onBack }: Props) {
  const training = useTraining(board);
  const bar = useRef<HTMLDivElement>(null);
  const at = training.status === 'ready' ? training.at : 0;
  // A new step starts at the top of the review, if you'd scrolled past it. On a long game the row being looked at can
  // be further down than the screen: then the page scrolls just enough to show it. Past that, scrolling is the player's.
  useEffect(() => {
    const top = bar.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) bar.current?.scrollIntoView({ block: 'start' });
    const row = document.querySelector('.review-board--you .review-row.is-step');
    if (row && row.getBoundingClientRect().bottom > window.innerHeight) row.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const step = training.status === 'ready' ? training.steps[at] : null;
  const hasBoards = step !== null && step.kind !== 'summary';
  return (
    <main className={cx('screen training', hasBoards && 'training--boards')}>
      <div className="training__bar" ref={bar}>
        <div className="training__top">
          <button type="button" className="outline-btn training__back" onClick={onBack}>
            <span aria-hidden="true">✕</span> {backLabel}
          </button>
          {training.status === 'ready' && <HelperPick helper={training.helper} onPick={training.setHelper} thinking={thinking(training, step)} />}
          {training.status === 'ready' && <TreasureChest counts={training.chest} />}
        </div>
        {training.status === 'ready' && <StepBar steps={training.steps} at={at} onGo={training.goTo} />}
      </div>
      {training.status === 'loading' && <p className="training__note">Loading your game…</p>}
      {training.status === 'missing' && <p className="training__note">This game isn't saved on this device, so it can't be reviewed.</p>}
      {training.status === 'ready' && step && (
        <>
          <p className="visually-hidden" aria-live="polite">{stepLabel(step)}, step {at + 1} of {training.steps.length}</p>
          <div className="training__body">{stepBody(step, training, helperName(training.helper))}</div>
          <div className="training__nav">
            {at > 0 && (
              <button type="button" className="outline-btn" onClick={() => training.goTo(at - 1)}>
                ← {stepLabel(training.steps[at - 1])}
              </button>
            )}
            {at < training.steps.length - 1
              ? <button type="button" className="primary-btn" onClick={() => training.goTo(at + 1)}>{stepLabel(training.steps[at + 1])} →</button>
              : <button type="button" className="primary-btn" onClick={onBack}>Done</button>}
          </div>
        </>
      )}
    </main>
  );
}

function stepBody(step: ReviewStep, { game, yours, pickFor, gameOf, scoreFor, found }: ReadyTraining, name: string) {
  const boards = { slots: slotsOf(game) };
  const whole = (kind: HelperGame) => gameOf(kind) ?? emptyRows(3);
  const steps = (kind: HelperGame) => gameOf(kind)?.length ?? null;
  const scores = (who: Who, n: number) => Array.from({ length: n }, (_, row) => scoreFor(who, row));
  const overall = { you: scores('you', game.guesses.length), own: scores('own', steps('own') ?? 0) };
  switch (step.kind) {
    case 'summary':
      return <SummaryCard game={game} helperName={name} helperSteps={steps('own')} scores={overall} />;
    case 'row': {
      const helper = fromClues(pickFor, step.row, slotsOf(game));
      return (
        <>
          <TrainingBoards {...boards} helperTitle={`${name}, from your clues`} step={step.row} helperRows={helper.rows} yourRows={yours} />
          <div className="training__cards">
            <RowNotes game={game} row={step.row} rows={yours} scores={scores('you', step.row + 1)} />
            <CompareGuesses helperName={name} you={scoreFor('you', step.row)} helper={helper.done ? null : scoreFor('clues', step.row)} />
          </div>
        </>
      );
    }
    case 'opener':
      return (
        <>
          <p className="training-card__line">
            What if we both started with your row 1? From there, {name} needed {steps('opener') ?? '—'} steps in all.
          </p>
          <TrainingBoards {...boards} helperTitle={`${name}, from your opener`} helperRows={whole('opener')} yourRows={yours} />
        </>
      );
    case 'solutions':
      return <EndCard game={game} helperName={name} yourRows={yours} helperRows={whole('own')} helperSteps={steps('own')} scores={overall} found={found} />;
  }
}

type ReadyTraining = Extract<Training, { status: 'ready' }>;

// The helper's rows from your clues, up to the row shown. It stops at the first pick that is the fleet: it would have
// won there, so later rows have nothing to show (done: the row shown comes after that win).
function fromClues(pickFor: ReadyTraining['pickFor'], upTo: number, slots: number): { rows: ReviewRow[]; done: boolean } {
  const rows: ReviewRow[] = [];
  for (let row = 0; row <= upTo; row++) {
    const pick = pickFor(row) ?? emptyRows(1)[0];
    rows.push(pick);
    if (pick.feedback?.exact === slots) return { rows, done: row < upTo };
  }
  return { rows, done: false };
}

// The helper is still working out what this step shows: its light blinks.
function thinking({ game, pickFor, gameOf }: ReadyTraining, step: ReviewStep | null): boolean {
  if (step?.kind === 'row') return !fromClues(pickFor, step.row, slotsOf(game)).done && pickFor(step.row) === null;
  if (step?.kind === 'opener') return gameOf('opener') === null;
  return gameOf('own') === null;
}
