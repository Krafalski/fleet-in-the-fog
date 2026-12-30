// Review with the pilot: a finished Open Sea game, step by step, next to a helper (docs/TRAINING-PLAN.md).
// Opened from the results' This game card or a Harbor log row; Back returns there.
// The screen only shows: the state comes from useTraining, and each step's parts are their own components.
// Placeholders ([…] and —) stand where the numbers and words will go.
import { useEffect, useRef, useState } from 'react';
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
import { emptyRows } from '../../rules/solver/fromGame';
import { helperBoard } from '../../rules/nextRow';
import { anyHints, hintsAt, hintsInAll } from '../../rules/hintCount';
import { slotsOf } from '../../rules/reducer';
import { cx } from '../../ui/cx';
import { WelcomeCard } from './WelcomeCard';
import { MarksKeyLink } from './MarksKey';
import { loadPrefs, savePrefs, welcomeOn, WELCOME_TIMES } from '../../data/prefs';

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

  // The welcome card, the first few times Training opens (each open counts once).
  const [welcome, setWelcome] = useState(() => welcomeOn(loadPrefs()));
  const counted = useRef(false); // once per open, even when React runs the effect twice in development
  useEffect(() => {
    const prefs = loadPrefs();
    if (counted.current || !welcomeOn(prefs)) return;
    counted.current = true;
    savePrefs({ ...prefs, trainingWelcome: prefs.trainingWelcome + 1 });
  }, []);
  const startReview = (never: boolean) => {
    if (never) savePrefs({ ...loadPrefs(), trainingWelcome: WELCOME_TIMES });
    setWelcome(false);
  };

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
          {training.status === 'ready' && <TreasureChest chest={training.chest} />}
        </div>
        {training.status === 'ready' && <StepBar steps={training.steps} at={at} onGo={training.goTo} />}
      </div>
      {training.status === 'loading' && <p className="training__note">Loading your game…</p>}
      {training.status === 'missing' && <p className="training__note">This game isn't saved on this device, so it can't be reviewed.</p>}
      {training.status === 'ready' && welcome && <div className="training__body"><WelcomeCard onStart={startReview} /></div>}
      {training.status === 'ready' && step && !welcome && (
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

function stepBody(step: ReviewStep, { game, steps: allSteps, goTo, yours, pickFor, gameOf, scoreFor, found }: ReadyTraining, name: string) {
  const hints = anyHints(hintsInAll(game)) ? game.guesses.map((_, row) => hintsAt(game, row)).concat(hintsAt(game, game.guesses.length)) : null;
  const boards = { slots: slotsOf(game), hints };
  const toRow = (row: number) => goTo(allSteps.findIndex((s) => s.kind === 'row' && s.row === row));
  const whole = (kind: HelperGame) => gameOf(kind) ?? emptyRows(3);
  const steps = (kind: HelperGame) => gameOf(kind)?.length ?? null;
  const scores = (who: Who, n: number) => Array.from({ length: n }, (_, row) => scoreFor(who, row));
  const overall = { you: scores('you', game.guesses.length), own: scores('own', steps('own') ?? 0) };
  switch (step.kind) {
    case 'summary':
      return <SummaryCard game={game} helperName={name} helperSteps={steps('own')} scores={overall} />;
    case 'row': {
      const helper = helperBoard(game, yours, step.row, pickFor, name);
      return (
        <>
          <TrainingBoards {...boards} helperTitle={`${name}, from your clues`} step={step.row} yourRows={yours} onYourRow={toRow}
            helperRows={helper.rows} helperCopies={helper.copies} helperLine={helper.line} />
          <MarksKeyLink />
          <RowNotes game={game} row={step.row} rows={yours} scores={scores('you', step.row + 1)} />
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
      return <EndCard game={game} helperName={name} yourRows={yours} helperRows={whole('own')} helperSteps={steps('own')} scores={overall} found={found} hints={hints} />;
  }
}

type ReadyTraining = Extract<Training, { status: 'ready' }>;

// The helper is still working out what this step shows: its light blinks.
function thinking({ game, yours, pickFor, gameOf }: ReadyTraining, step: ReviewStep | null): boolean {
  if (step?.kind === 'row') {
    const board = helperBoard(game, yours, step.row, pickFor, '');
    return board.rows.some((r) => r.ships === null);
  }
  if (step?.kind === 'opener') return gameOf('opener') === null;
  return gameOf('own') === null;
}
