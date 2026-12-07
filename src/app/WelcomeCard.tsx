// The welcome card that sits over the game when today's puzzle hasn't been played yet.
// Front: the date, "Can you find today's fleet?", ghost ships in the fog, the six ships, and Play.
// "Help" flips the card to the rules; "Back" flips it back. Play fades the card away.
import { useState } from 'react';
import { RulesCard } from '../game-pieces/RulesCard';
import { Boat } from '../art/Boat';
import { formatDate } from '../rules/dates';
import { SHIP_DISPLAY_ORDER } from '../rules/ships';
import { HelpRules } from '../game-pieces/HelpRules';
import { Dialog } from '../ui/Dialog';

// A fixed, made-up fleet for the ghost ships, so the picture never hints at the real answer.
const GHOSTS = ['schooner', 'tug', 'junk', 'yacht'] as const;

// startOn: 'rules' when opened from the message-in-a-bottle button during a game.
export function WelcomeCard({ today, onPlay, startOn = 'front' }: { today: string; onPlay: () => void; startOn?: 'front' | 'rules' }) {
  const [page, setPage] = useState<'front' | 'rules'>(startOn);
  const [leaving, setLeaving] = useState(false);
  function play() {
    setLeaving(true);
    window.setTimeout(onPlay, 400); // matches the fade in app.css
  }

  // Help: the same card as How to build your fleet (title + silver compass, scrolling middle, pinned buttons,
  // tap outside to close).
  if (page === 'rules') {
    const fromGame = startOn === 'rules'; // opened from the bottle during a game
    return (
      <RulesCard
        title="Help"
        metal="silver"
        today={today}
        onClose={fromGame ? onPlay : () => setPage('front')}
        foundText="Thanks for reading. It's in your fleet now."
        footer={fromGame ? (
          <button type="button" className="primary-btn primary-btn--small" onClick={onPlay}>Back to the game</button>
        ) : (
          <div className="rules-card__buttons">
            <button type="button" className="link-btn" onClick={() => setPage('front')}>Back</button>
            <button type="button" className="primary-btn primary-btn--small" onClick={onPlay}>Play</button>
          </div>
        )}
      >
        <HelpRules />
      </RulesCard>
    );
  }

  return (
    <Dialog labelledBy="intro-title" variant="welcome" cardClass="intro__card" overlayClass={`intro${leaving ? ' intro--leaving' : ''}`}>
        {page === 'front' ? (
          <>
            <p className="intro__date">{formatDate(today)}</p>
            <h2 id="intro-title">Can you find today's fleet?</h2>

            <div className="intro__fog" aria-hidden="true">
              <span className="cloud intro__cloud intro__cloud--left" />
              <span className="cloud intro__cloud intro__cloud--right" />
              <div className="intro__ghosts">
                {GHOSTS.map((kind, i) => <Boat key={i} kind={kind} look="locked" size={1.15} />)}
              </div>
            </div>

            <div className="intro__ships" aria-hidden="true">
              {SHIP_DISPLAY_ORDER.map((kind) => <Boat key={kind} kind={kind} size={0.9} />)}
            </div>

            <button type="button" className="primary-btn intro__play" onClick={play} autoFocus>Play</button>
            <button type="button" className="link-btn" onClick={() => setPage('rules')}>Help</button>
          </>
        ) : null}
    </Dialog>
  );
}
