// The result pop-up, after the fleet sails home (win) or shrinks away (loss). Close it to look at the board.
// No "Look at the board" button: the ✕ shows the board (Practice), or the results, where "Show my guesses" is one tap away.
import { Dialog } from '../../../ui/Dialog';
import { Creature } from '../../../art/Creature';
import { HelperArt } from '../../../art/Helpers';
import { mentorWin } from '../../../rules/practice';
import { BinocularsIcon, SpyglassLineIcon } from '../../../art/icons';
import { crossoverIn, practiceHarbor, practiceSightingFor } from '../../../rules/sightings';
import { PRACTICE_COLORS } from '../../../art/practiceColors';
import { gameScore } from '../../../rules/game';
import { solvedLine } from '../../../rules/share';
import type { GameState } from '../../../model/game';

type Props = {
  state: GameState;
  practice: boolean;
  replaying: boolean;
  shown: number;            // the guesses to show: this round's on a replay, every guess otherwise
  onClose: () => void;
  onNewGame: () => void;    // Practice
  onKeepTrying: () => void;
  onReveal: () => void;
};

export function EndDialog({ state, practice, replaying, shown, onClose, onNewGame, onKeepTrying, onReveal }: Props) {
  // Score = guesses + hints. Shown with the hints, so it's clear where the extra points came from.
  const scoreLine = (guesses: number) =>
    solvedLine(guesses, state.hintsUsed, state.spyglasses ?? 0, state.spyglassPoints ?? 0, gameScore(guesses, state.hintsUsed, state.spyglassPoints ?? 0));
  const newGame = () => { onClose(); onNewGame(); };
  return (
    <Dialog label="Result" onClose={onClose} variant="end" cardClass={`end-card end-card--${state.status}`}>
      <button type="button" className="end-card__x" aria-label="Close" onClick={onClose}>✕</button>
      {practice && state.status === 'won' ? <PracticeWin state={state} onNewGame={newGame} /> : (
        <>
          <h2>{state.status === 'won' ? (replaying ? 'Replay solved!' : 'Fleet found!') : 'The fleet slipped away'}</h2>
          <p>{state.status === 'won' ? scoreLine(practice ? state.guesses.length : shown) : state.revealed ? 'Out of guesses. This one got away.' : 'Out of guesses. The fleet is still lost in the fog. Keep trying adds 10 more rows.'}</p>
          <div className="end-card__buttons">
            {state.status === 'lost' && !state.revealed ? (
              <>
                <button type="button" className="primary-btn primary-btn--small" onClick={onKeepTrying}>Keep trying</button>
                <button type="button" className="outline-btn" onClick={() => { onClose(); onReveal(); }}>Reveal the fleet</button>
                {practice && <button type="button" className="outline-btn" onClick={newGame}>New game</button>}
              </>
            ) : practice ? (
              <button type="button" className="primary-btn primary-btn--small" onClick={newGame}>New game</button>
            ) : (
              <button type="button" className="primary-btn primary-btn--small" onClick={onClose}>See the day's results</button>
            )}
          </div>
        </>
      )}
    </Dialog>
  );
}

// A Practice win: "Fleet found!", the animal this score sights (gently bobbing; only the urchins are counted), and under
// it a gold pill that says why: the guesses, then one line per kind of help with its icon (so the icons' names are
// learned along the way), then the score. The pill's space is always the size of the longest version, so the card
// is the same height every time.
function PracticeWin({ state, onNewGame }: { state: GameState; onNewGame: () => void }) {
  const guesses = state.guesses.length;
  const lookouts = state.hintsUsed;
  const spyCount = state.spyglasses ?? 0;
  const spyPoints = state.spyglassPoints ?? 0;
  const points = gameScore(guesses, lookouts, spyPoints);
  const harbor = practiceHarbor(state);
  const kind = practiceSightingFor(points, state);
  // The other harbor's animal in practice: in colors of its own (pastel or jewel), so it's never mistaken for the daily one.
  const colors = crossoverIn(harbor, kind) ? PRACTICE_COLORS[harbor][kind] : undefined;
  return (
    <div className="win-card">
      <h2 className="win-card__title">Fleet found!</h2>
      <div className="win-card__sight">
        {state.mentored ? (
          // Animals are for games won without Mentor, so Mentor itself says well done here.
          <span className="win-card__animal win-card__mentor"><HelperArt helper="knuth" size={56} /><span>{mentorWin(guesses)}</span></span>
        ) : (
          <span className="win-card__animal"><Creature kind={kind} harbor={harbor} colors={colors} size={2.1} /></span>
        )}
        <div className="win-card__pill-space">
          <div className="win-card__pill">
            <strong>Solved in {guesses}</strong>
            {lookouts > 0 && <span className="win-card__help"><BinocularsIcon /> {lookouts} {lookouts === 1 ? 'Lookout' : 'Lookouts'} <b>+{lookouts}</b></span>}
            {spyCount > 0 && <span className="win-card__help"><SpyglassLineIcon /> {spyCount} {spyCount === 1 ? 'Spyglass' : 'Spyglasses'} <b>+{spyPoints}</b></span>}
            {(lookouts > 0 || spyCount > 0) && <span className="win-card__score">Score {points}</span>}
          </div>
        </div>
      </div>
      <button type="button" className="primary-btn primary-btn--small win-card__btn" onClick={onNewGame}>New game</button>
    </div>
  );
}
