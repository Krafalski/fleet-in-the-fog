// The welcome card that sits over the game when today's puzzle hasn't been played yet.
// Front: the date, "Can you find today's fleet?", ghost ships in the fog, the six ships, and Play.
// "How to play" flips the card to the rules; "Back" flips it back. Play fades the card away.
import { useState, type ReactNode } from 'react';
import { RulesCard } from './RulesCard';
import { NoteFlag } from './NoteFlag';
import { Boat, SHIP_DISPLAY_ORDER } from '../Boat';
import { MODES } from '../game/game';
import { formatDate } from '../game/dates';
import { LegendKeys } from './LegendKeys';
import { KEEP_TRYING_ROWS } from '../game/reducer';

// A fixed, made-up fleet for the ghost ships, so the picture never hints at the real answer.
const GHOSTS = ['schooner', 'tug', 'junk', 'yacht'] as const;

// startOn: 'rules' when opened from the message-in-a-bottle button during a game.
export function IntroModal({ today, onPlay, startOn = 'front' }: { today: string; onPlay: () => void; startOn?: 'front' | 'rules' }) {
  const [page, setPage] = useState<'front' | 'rules'>(startOn);
  const [leaving, setLeaving] = useState(false);
  function play() {
    setLeaving(true);
    window.setTimeout(onPlay, 400); // matches the fade in app.css
  }

  // How to play: the same card as How to build your fleet (title + silver compass, scrolling middle, pinned buttons,
  // tap outside to close).
  if (page === 'rules') {
    const fromGame = startOn === 'rules'; // opened from the bottle during a game
    return (
      <RulesCard
        title="How to play"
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
        <HowToPlayRules />
      </RulesCard>
    );
  }

  return (
    <div className={`intro${leaving ? ' intro--leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro__card">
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
            <button type="button" className="link-btn" onClick={() => setPage('rules')}>How to play</button>
          </>
        ) : null}
      </div>
    </div>
  );
}

// The How to play list, shared by this card (from the welcome card's "How to play") and the How to play screen.
export function HowToPlayRules() {
  return (
    <ol className="intro__rules">
          {/* Each item: a short lead, then one idea per line (like the anchor keys), so it scans at a glance. */}
          <li>
            A fleet is crossing the infamous Foggy Harbor: {MODES.easy.slots} ships in the <b>Bay</b> (easy), {MODES.hard.slots} on the <b>Open Sea</b> (hard).
            <Line>Help them through safely: name each ship and its place in the fleet.</Line>
            <Line><b>Ships can repeat</b>, even all of one kind.</Line>
          </li>
          <li>
            Tap a ship to place it.
            <Line>Tap it again to take it back, or drag it to another spot.</Line>
            <Line>Fill every spot, then press <b>Log guess</b>.</Line>
          </li>
          <li>
            <b>Bay:</b> anchors under your ships tell you:
            <LegendKeys perSpot size={20} keyClass="intro__key" />
          </li>
          <li>
            <b>Open Sea:</b> the same marks, but only as totals at the end of the row. They count how many are right. Work out which ones with your next guesses:
            <LegendKeys perSpot={false} keyClass="intro__key" />
          </li>
          <li>
            You have {MODES.easy.maxGuesses} guesses ({MODES.hard.maxGuesses} on the Open Sea).
            <Line>A new fleet comes in every day.</Line>
          </li>
          <li>
            Out of guesses? <b>Keep trying</b> adds {KEEP_TRYING_ROWS} more rows.
            <Line>Only your first result counts, so it's a safe way to learn.</Line>
          </li>
          <li>
            <b>Hints</b> add to your score (lower is better):
            <Line><b>Lookout</b> rules out a ship (+1). It may name one you've already greyed out.</Line>
            <Line><b>Spyglass</b>, Open Sea only, finds a ship in its right spot (+2, or free with a golden one).</Line>
          </li>
          <li>
            <b>Notes</b>, just for you. Tap a ship in a finished row to flag it:
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="exact" size={0.7} /></span><span>Right here</span></span>
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="near" size={0.7} /></span><span>Somewhere else</span></span>
            <span className="intro__key"><span className="intro__flag"><NoteFlag kind="no" size={0.7} /></span><span>Not in the fleet</span></span>
            <Line>Press and hold a ship in the tray to grey it out (it stays pickable).</Line>
          </li>
          <li className="intro__keys">
            Keyboard:
            <Line><kbd>B</kbd> <kbd>C</kbd> <kbd>G</kbd> <kbd>P</kbd> <kbd>R</kbd> <kbd>Y</kbd> place ships</Line>
            <Line><kbd>←</kbd> <kbd>→</kbd> pick a spot</Line>
            <Line><kbd>Enter</kbd> logs the guess</Line>
            <Line><kbd>Backspace</kbd> clears a spot</Line>
          </li>
    </ol>
  );
}

// One idea on its own line under a How to play item. The inner span keeps bold words and keys inline with the text.
function Line({ children }: { children: ReactNode }) {
  return <span className="intro__key"><span>{children}</span></span>;
}
