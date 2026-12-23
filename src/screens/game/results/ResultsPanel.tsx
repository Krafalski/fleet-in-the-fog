// Shown on the game screen once a game is over: the day's numbers, what was earned, and where to go next.
// "Earned" has two spots: the sea creature for the number of guesses, and a boat that lights up
// only when a streak (or the mystery boat) was earned with this game. When a broken streak can be
// mended, the boat spot shows the rescue dolphin's offer instead.
import { useEffect, useRef, useState } from 'react';
import { loadPrefs } from '../../../data/prefs';
import { BADGES, STEPS, ghostFor, stepKey, trackFor } from '../../../rules/badges';
import { nextBoatCard, stepLabel } from '../../../rules/boatCards';
import { MODES, gameScore, otherGameOf } from '../../../rules/game';
import { totalGuesses } from '../../../rules/reducer';
import { RepairCard } from '../../../game-pieces/RepairCard';
import { formatDate } from '../../../rules/dates';
import { creatureName } from '../../../rules/creatures';
import { harborOf, sightingBucket, sightingFor, topScore } from '../../../rules/sightings';
import { SailboatShape } from '../../../art/icons';
import { ResultStats } from './ResultStats';
import { SightingNotes } from './SightingNotes';
import { ThisGame } from './ThisGame';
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
};

export function ResultsPanel({ state, outcome, today, onMode, onOpenLog, onOpenFleet, onReveal, onKeepTrying, onPlayDay, onShowGuesses, still }: Props) {
  const { next, day, progress, everyone, sightings, repairDone, repairStreak } = useResultsData(state, outcome, today);
  const { streak, badges, looksEarned, looksEarnedBy, trophy, repairs, offer } = progress;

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

  const other: DailyMode = otherGameOf(state.mode as DailyMode); // the same board in the other game
  const otherPlayed = day !== null && day[other] !== undefined;

  // Spot 1: the creature for this score (guesses + hints), from this game's ladder (rules/sightings.ts). Greyed out
  // on a loss.
  const harbor = harborOf(state.mode);
  // Copied to share (this board): the harbor's parrot perches by the lighthouse. The share key's saved board
  // remembers it across visits.
  const boardId = `${state.dateKey}:${state.mode}`;
  const [shared, setShared] = useState(() => loadPrefs().shareKeyFor === boardId);
  const creature = sightingFor(points, harbor);
  const top = topScore(harbor);
  // The animal moves on its card, except when a boat steals the show: then it stays still, unless it's the first
  // time this animal has ever been sighted (both are worth seeing). Counts include this win once it's saved.
  const firstSighting = !sightings || (sightings[sightingBucket(points, harbor)] ?? 0) <= 1;

  // Spot 2: a boat look earned with this game, if there was one. Each boat has a Bay look and an Open Sea look,
  // in year 1 and year 2, earned in order on the ladder (rules/badges.ts).
  // Otherwise it shows the last look earned in this game's track, greyed out, with what the next one needs.
  const earnedOn = counted?.playedOn;
  const track = trackFor(state.mode as DailyMode);
  const resultKey = `${state.dateKey}:${state.mode}`;
  const reachedToday: Step[] = counted ? STEPS.filter((st) => looksEarnedBy[stepKey(st)] === resultKey) : [];
  // More than one step on the same day (a new boat and new colors, say): EarnedCards flips through them, biggest first.
  const steps = [...reachedToday].reverse();
  // Only the game that was lost shows the ghost ship; a win on the same day shows the usual boat card.
  // Bay losses bring the light ghost, Open Sea losses the dark one.
  const ghostToday = counted?.status === 'lost' && !!earnedOn && badges[ghostFor(state.mode as DailyMode)] === earnedOn;
  const ghost = BADGES.find((b) => b.days === null);
  // Nothing new today: the next look in this track, greyed, and what it still needs (rules/boatCards.ts).
  const quiet = nextBoatCard(track, looksEarned, progress.ladder);
  const trophyToday = !!earnedOn && trophy === earnedOn;
  // The win screen (docs/HARBOR-PLAN.md; the old one: ?harbor-win=old): the harbor plays, then these
  // results roll up over it. On a loss, only once the fleet is shown (the harbor would give the answer away).
  const harborCast = useHarborCast({ state, won, points, progress, sightings, today, reload: outcome });
  const inHarbor = harborWin && !!harborCast && (won || state.status === 'lost' && state.revealed);
  // A game that just ended: move focus to the heading, so screen readers announce the result (there's no popup
  // on daily games). A day opened already finished ("still") leaves focus alone.
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!still) headRef.current?.focus({ preventScroll: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const panel = (
    <section className={cx('day-panel', still && 'is-still')} aria-live="polite">
      {/* After a Replay the board on screen and the game that counts can end differently: say both, plainly. */}
      {playedAgain ? (
        <>
          <h2 ref={headRef} tabIndex={-1}>{state.status === 'won' ? 'Replay solved' : 'Replay slipped away'}</h2>
          <p className="day-panel__replay">
            Only your first game counts. It was {won ? `solved, score ${points}` : 'a miss'}, and the numbers below are from it.
          </p>
        </>
      ) : (
        <h2 ref={headRef} tabIndex={-1}>{won ? 'Fleet found' : 'The fleet slipped away'}</h2>
      )}
      {state.dateKey !== today && (
        <p className="day-panel__past">A past day: it counts for your animal sightings and averages, but not your streak.</p>
      )}

      <ResultStats won={won} points={points} guesses={guesses} hints={hints + spyPoints} streak={streak} everyone={everyone} isToday={state.dateKey === today} />


      {/* In the harbor, the scene shows what was earned; only the repair offer stays, as a card. */}
      {inHarbor ? (offer || repairDone) && (
        <RepairCard repairs={repairs} offer={offer} onUse={mend} repairedTo={repairDone?.streak} earned={repairDone?.boats} />
      ) : (
        <EarnedCards boxRef={earnedRef} minHeight={repairDone ? earnedHeight : undefined}
        won={won} creature={creature} harbor={harbor} sightedLine={`Sighted in ${points}${points > top ? ` (${top} or more)` : ''}`}
        repair={offer || repairDone ? <RepairCard repairs={repairs} offer={offer} onUse={mend} repairedTo={repairDone?.streak} earned={repairDone?.boats} /> : null}
        steps={won ? steps : []} stepLabel={stepLabel}
        animalStill={won && steps.length > 0 && !firstSighting}
        ghost={ghostToday && ghost ? { kind: ghost.kind, name: ghost.name, look: trackFor(state.mode as DailyMode) === 'sea' ? 'night' : 'color' } : null}
        quiet={quiet}
        onOpenFleet={onOpenFleet} />
      )}


      <SightingNotes outcome={outcome} mode={state.mode as DailyMode} trophyToday={trophyToday} onOpenFleet={onOpenFleet} />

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

      {/* What next, always in the same order (docs/archive/NAVIGATION.md): the one best next step, then the same three
          ways to keep playing, then this game's own things. */}
      {/* Today: the other game of the day comes first. A past day: the next day in the same game comes first
          (a Bay-only player keeps moving forward through the log), with this day's other game as a small link. */}
      {(!otherPlayed || (next && onPlayDay)) && (
        <div className="day-panel__group">
          <h3 className="day-panel__label">Next</h3>
          {!otherPlayed && (state.dateKey === today || !(next && next !== 'all' && onPlayDay && next.mode === state.mode)) ? (
            <button type="button" className="primary-btn" onClick={() => onMode(other)}>{trackFor(other) === 'sea' ? 'Head out to the Open Sea →' : 'Back to the Bay →'}</button>
          ) : next === 'all' ? (
            <p className="day-panel__all">You've sailed every day in the log! ⚓ A new fleet comes in tomorrow.</p>
          ) : next && onPlayDay ? (
            <>
              <button type="button" className="primary-btn" onClick={() => onPlayDay(next.day, next.mode)}>
                {formatDate(next.day, false)} · {MODES[next.mode].label} →
              </button>
              {!otherPlayed && (
                <button type="button" className="link-btn day-panel__also" onClick={() => onMode(other)}>
                  Or {formatDate(state.dateKey, false)} · {MODES[other].label} →
                </button>
              )}
            </>
          ) : null}
        </div>
      )}

      <div className="day-panel__group">
        <h3 className="day-panel__label">Keep playing</h3>
        {/* Practice opens in the size just played; it never counts. */}
        <KeepPlaying variant="panel" first={{ label: 'Practice', icon: <SailboatShape />, onClick: () => onMode(trackFor(state.mode as DailyMode) === 'sea' ? 'practice-hard' : 'practice-easy') }}
          onOpenLog={onOpenLog} onOpenFleet={() => onOpenFleet()} />
      </div>

      <ThisGame boardId={boardId} onShowGuesses={onShowGuesses} onCopied={() => setShared(true)} share={{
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
  return <HarborResults cast={harborCast} peek={peek} parrot={shared}>{panel}</HarborResults>;
}
