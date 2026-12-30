// Shown on the game screen once a game is over: the day's numbers, what was earned, and where to go next.
// "Earned" has two spots: the sea creature for the number of guesses, and a boat that lights up
// only when a streak (or the mystery boat) was earned with this game. When a broken streak can be
// mended, the boat spot shows the rescue dolphin's offer instead.
import { useEffect, useRef, useState } from 'react';
import { loadPrefs } from '../../../data/prefs';
import { BADGES, STEPS, ghostFor, stepKey, trackFor } from '../../../rules/badges';
import { newStepCard, nextBoatCard } from '../../../rules/boatCards';
import { MODES, gameScore, isCurrentBoard } from '../../../rules/game';
import { totalGuesses } from '../../../rules/reducer';
import { RepairCard } from '../../../game-pieces/RepairCard';
import { formatDate } from '../../../rules/dates';
import { creatureName } from '../../../rules/creatures';
import { harborOf, sightingBucket, sightingFor, topScore } from '../../../rules/sightings';
import { GameIcon, SailboatShape } from '../../../art/icons';
import { ResultStats } from './ResultStats';
import { StreakFlag } from './StreakFlag';
import { SightingNotes } from './SightingNotes';
import { ThisGame } from './ThisGame';
import { canReview } from '../../../rules/review';
import type { ReviewBoard } from '../../../rules/review';
import { KeepPlaying } from '../../../game-pieces/KeepPlaying';
import { EarnedCards } from './EarnedCards';
import { useResultsData } from './useResultsData';
import type { DailyMode, Mode } from '../../../model/ids';
import type { GameState } from '../../../model/game';
import type { Step } from '../../../model/fleet';
import type { Outcome } from '../../../model/views';
import { cx } from '../../../ui/cx';
import { harborWin } from '../../../dev/flags';
import { HarborResults } from '../../harbor-scene/HarborResults';
import { useHarborCast } from '../../harbor-scene/useHarborCast';

type Props = {
  state: GameState;          // the finished game
  outcome: Outcome | null;   // arrives when the game ended just now; its arrival reloads the numbers below
  today: string;
  onMode: (mode: Mode) => void;
  onOpenLog: () => void;
  onOpenFleet: (focus?: string) => void; // focus: a creature or boat kind to show
  onPlayDay?: (dateKey: string, mode: DailyMode) => void; // the Next banner: open a past day
  still?: boolean; // the game was already over when it opened: skip the slide-in
  onReveal: () => void;      // after a loss: lift the fog and show the fleet
  onKeepTrying: () => void;  // after a loss: play the same fleet again (a Replay; it doesn't count)
  onShowGuesses?: () => void; // the finished board
  onReview?: (board: ReviewBoard) => void; // Review with the pilot (Open Sea games only)
};

export function ResultsPanel({ state, outcome, today, onMode, onOpenLog, onOpenFleet, onReveal, onKeepTrying, onPlayDay, onShowGuesses, onReview, still }: Props) {
  const { next, day, progress, everyone, sightings, repairDone, repairStreak } = useResultsData(state, outcome, today);
  const { streak, badges, looksEarned, looksEarnedBy, cups, repairs, offer } = progress;

  // After a repair the card stays put and says it worked, instead of swapping for another card (which jumped):
  // keep the cards' height, so the page doesn't shift.
  const earnedRef = useRef<HTMLDivElement | null>(null);
  const [earnedHeight, setEarnedHeight] = useState<number | undefined>(undefined);
  function mend() {
    setEarnedHeight(earnedRef.current?.offsetHeight);
    return repairStreak();
  }

  // The first finished game is the one that counts. Until it has loaded, show the game on screen.
  const counted = day?.[state.mode as DailyMode];
  const won = counted ? counted.status === 'won' : state.status === 'won';
  const guesses = counted ? counted.guesses : totalGuesses(state);
  const hints = counted ? counted.hints ?? 0 : state.hintsUsed;
  const spyglasses = counted ? counted.spyglasses ?? 0 : state.spyglasses ?? 0;
  const spyPoints = counted ? counted.spyglassPoints ?? 0 : state.spyglassPoints ?? 0;
  const points = gameScore(guesses, hints, spyPoints); // the score: guesses + hints + what spyglasses added
  // The board on screen can be a Replay, which may end differently from the game that counts.
  const playedAgain = state.rounds > 1 || (counted !== undefined && state.rounds > (counted.rounds ?? 1));


  // Spot 1: the creature for this score (guesses + hints), from this game's ladder (rules/sightings.ts). Greyed out
  // on a loss.
  const harbor = harborOf(state.mode);
  // Copied to share (this board): the harbor's parrot perches by the lighthouse. The share key's saved board
  // remembers it across visits.
  const boardId = `${state.dateKey}:${state.mode}`; // this game's key ('2026-12-25:hard')
  const reviewMode = canReview(state.mode) ? state.mode : null; // only Open Sea games have a review
  const [shared, setShared] = useState(() => loadPrefs().shareKeyFor === boardId);
  const creature = sightingFor(points, harbor);
  const top = topScore(harbor);
  // The animal moves on its card, except when a boat steals the show: then it stays still, unless it's the first
  // time this animal has ever been sighted (both are worth seeing). Counts include this win once it's saved.
  const firstSighting = !sightings || (sightings[sightingBucket(points, harbor)] ?? 0) <= 1;

  // Spot 2: a boat look earned with this game, if there was one. Each boat has a Bay look and an Open Sea look,
  // in year 1 and year 2, earned in order on the ladder (rules/badges.ts).
  // Otherwise it shows the last look earned in this game's track, greyed out, with what the next one needs.
  const track = trackFor(state.mode as DailyMode);
  const reachedToday: Step[] = counted ? STEPS.filter((st) => looksEarnedBy[stepKey(st)] === boardId) : [];
  // More than one step on the same day (a new boat and new colors, say): EarnedCards flips through them, biggest first.
  const steps = [...reachedToday].reverse();
  // A new boat, or a new look of a boat that was already in the fleet before this game.
  const cardFor = (st: Step) => newStepCard(st, !STEPS.some((o) => o.kind === st.kind && looksEarned[stepKey(o)] && looksEarnedBy[stepKey(o)] !== boardId));
  // Only the game that was lost shows the ghost ship; a win on the same day shows the usual boat card. It drifts by
  // after every loss, not just the first one that adds it to your fleet: a little company.
  // Bay losses bring the light ghost, Open Sea losses the dark one.
  const ghostToday = counted?.status === 'lost' && !!badges[ghostFor(state.mode as DailyMode)];
  const ghost = BADGES.find((b) => b.days === null);
  // Nothing new today: the next look in this track, greyed, and what it still needs (rules/boatCards.ts).
  const quiet = nextBoatCard(track, looksEarned, progress.ladder);
  // The year's cup this game won, if it did (rules/cups.ts): its own card, and the harbor's year-win scene.
  const cupToday = Object.entries(cups).find(([, won]) => won.by === boardId)?.[0] ?? null;
  // The win screen (docs/HARBOR-PLAN.md; the old one: ?harbor-win=old): the harbor plays, then these
  // results roll up over it. On a loss, only once the fleet is shown (the harbor would give the answer away).
  const harborCast = useHarborCast({ state, won, points, progress, sightings, today, reload: outcome });
  // The harbor: a win, a loss once the fleet is revealed, or a loss found on Keep trying (the first try counts, so it's
  // the loss's harbor: the ghost ship, with the hermit crab).
  const lossRevealed = state.status === 'lost' && state.revealed;
  const foundOnKeepTrying = state.status === 'won' && !won;
  const inHarbor = harborWin && !!harborCast && (won || lossRevealed || foundOnKeepTrying);
  // A game that just ended: move focus to the heading, so screen readers announce the result (there's no popup
  // on daily games). A day opened already finished ("still") leaves focus alone.
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!still) headRef.current?.focus({ preventScroll: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const panel = (
    <section className={cx('day-panel', still && 'is-still')} aria-live="polite">
      {/* After a Replay the board on screen and the game that counts can end differently: say both, plainly. */}
      {playedAgain ? (
        <>
          <div className="day-panel__head">
            <h2 ref={headRef} tabIndex={-1}>{state.status === 'won' ? 'Replay solved' : 'Replay slipped away'}</h2>
            <StreakFlag streak={streak} />
          </div>
          <p className="day-panel__replay">
            Only your first game counts. It was {won ? `solved, score ${points}` : 'a miss'}, and the numbers below are from it.
          </p>
        </>
      ) : (
        <div className="day-panel__head">
          <h2 ref={headRef} tabIndex={-1}>{won ? 'Fleet found' : 'The fleet slipped away'}</h2>
          <StreakFlag streak={streak} />
        </div>
      )}
      {!isCurrentBoard(state.dateKey, state.mode, today) && (
        <p className="day-panel__past">A past day: it counts for your animal sightings and averages, but not your streak.</p>
      )}

      <ResultStats won={won} points={points} guesses={guesses} hints={hints + spyPoints} everyone={everyone} isToday={isCurrentBoard(state.dateKey, state.mode, today)} />


      {/* In the harbor, the scene shows what was earned; only the repair offer stays, as a card. */}
      {inHarbor ? (offer || repairDone) && (
        <RepairCard repairs={repairs} offer={offer} onUse={mend} repairedTo={repairDone?.streak} earned={repairDone?.boats} />
      ) : (
        <EarnedCards boxRef={earnedRef} minHeight={repairDone ? earnedHeight : undefined}
        won={won} creature={creature} harbor={harbor} sightedLine={`Sighted in ${points}${points > top ? ` (${top} or more)` : ''}`}
        repair={offer || repairDone ? <RepairCard repairs={repairs} offer={offer} onUse={mend} repairedTo={repairDone?.streak} earned={repairDone?.boats} /> : null}
        steps={won ? steps : []} cardFor={cardFor}
        animalStill={won && steps.length > 0 && !firstSighting}
        ghost={ghostToday && ghost ? { kind: ghost.kind, name: ghost.name, look: trackFor(state.mode as DailyMode) === 'sea' ? 'night' : 'color' } : null}
        quiet={quiet}
        onOpenFleet={onOpenFleet} />
      )}


      <SightingNotes outcome={outcome} mode={state.mode as DailyMode} cupToday={cupToday} onOpenFleet={onOpenFleet} />

      {/* A loss keeps the fleet in the fog: look now, or try again (a Replay doesn't count). */}
      {state.status === 'lost' && !state.revealed && (
        <div className="lost-choice">
          <p>The fleet is still lost in the fog. Want another go first?</p>
          <div className="lost-choice__buttons">
            <button type="button" className="primary-btn primary-btn--small" onClick={onKeepTrying}>Keep trying</button>
            <button type="button" className="outline-btn" onClick={onReveal}>Reveal the fleet</button>
          </div>
        </div>
      )}

      {/* Up next: a button for each game, the Bay first. Each one says plainly what it opens: today's
          game, or a previous day's from the Harbor log (with its date). A game with nothing left says so. */}
      {next && onPlayDay && (
        <div className="day-panel__group">
          <h3 className="day-panel__label">Up next</h3>
          {!next.easy && !next.hard ? (
            <p className="day-panel__all">You've sailed every day in the log! ⚓ A new fleet comes in tomorrow.</p>
          ) : (['easy', 'hard'] as const).map((m) => {
            const up = next[m];
            const game = MODES[m].label;
            if (!up) return <p key={m} className="day-panel__none">Every {game} game is played. A new one comes in tomorrow.</p>;
            return (
              <button key={m} type="button" className={`day-panel__next game-btn game-btn--${m}`} onClick={() => onPlayDay(up.day, m)}>
                <GameIcon game={m} size={24} />
                <span className="day-panel__next-text">
                  {up.today ? <>Play today's {game} →</> : <>
                    Play a previous {game} game →
                    <small>{formatDate(up.day, false)}, from the Harbor log</small>
                  </>}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="day-panel__group">
        <h3 className="day-panel__label">Keep playing</h3>
        {/* Practice opens in the size just played; it never counts. */}
        <KeepPlaying variant="panel" first={{ label: 'Practice', icon: <SailboatShape />, onClick: () => onMode('practice') }}
          onOpenLog={onOpenLog} onOpenFleet={() => onOpenFleet()} />
      </div>

      <ThisGame boardId={boardId} onShowGuesses={onShowGuesses}
        onReview={onReview && reviewMode ? () => onReview({ dateKey: state.dateKey, mode: reviewMode }) : undefined} onCopied={() => setShared(true)} share={{
        dateKey: state.dateKey, mode: state.mode, won, guesses, hints, spyglasses, spyPoints,
        creature: won ? creatureName(creature, harbor) : null,
        streak,
        rows: state.rounds > 1 ? null : state.feedback, // a replay's board isn't the game that counts
        perSpot: state.perSpot,
      }} />
    </section>
  );
  if (!inHarbor || !harborCast) return panel;
  const peek = won ? `Fleet found · Score ${points}` : 'The fleet slipped away';
  const review = onReview && reviewMode ? () => onReview({ dateKey: state.dateKey, mode: reviewMode }) : undefined;
  return <HarborResults game={`${state.dateKey}:${state.mode}`} cast={harborCast} peek={peek} parrot={shared} onReview={review} onFleet={() => onOpenFleet()}>{panel}</HarborResults>;
}
