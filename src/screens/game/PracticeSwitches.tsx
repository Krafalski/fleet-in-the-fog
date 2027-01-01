// Practice's picker, where the daily games have their one-line description (docs/PRACTICE-SPOTS-PLAN.md):
//   Play: Bay / Open Sea   one tap sets up a board like that game (lit while the picker matches it)
//   Make your own          marks under each ship, or totals only
//   Spots                  4 to 8 with each ship, 4 to 6 with totals; each number in its own color
// Any change starts a new practice fleet, so the picker locks once the first row is logged: then a tap on it opens a
// small note with a New game button. A tap anywhere else, or Escape, closes the note.
import { useEffect, useRef, useState } from 'react';
import { PillGroup } from '../../ui/PillGroup';
import { GameIcon } from '../../art/icons';
import { MODES, MODE_LIST } from '../../rules/game';
import { PRACTICE_PRESETS, practiceGuesses, presetOf, spotsFor, withMarks, type PracticeSetup } from '../../rules/practice';
import { PracticeChest } from './PracticeChest';
import { cx } from '../../ui/cx';

// locked: mid-game (a row played, not over yet). finished: the game is over, so any choice starts the next fleet.
type Props = { setup: PracticeSetup; locked: boolean; finished: boolean; onSetup: (setup: PracticeSetup) => void; onNewGame: () => void;
  onMentor?: () => void }; // a Mentor game under way, setup opened from its panel: the way back to the panel

export function PracticeSwitches({ setup, locked, finished, onSetup, onNewGame, onMentor }: Props) {
  const [note, setNote] = useState(false);
  const noteRef = useRef<HTMLDivElement>(null);
  const preset = presetOf(setup);

  // Every choice goes through here: locked, it opens the note; otherwise a different setup (or any, once the game is
  // over) starts a new fleet.
  function choose(next: PracticeSetup) {
    if (locked) { setNote(true); return; }
    if (finished || next.perSpot !== setup.perSpot || next.slots !== setup.slots) onSetup(next);
  }

  // The note closes on a tap anywhere outside it, or Escape.
  useEffect(() => {
    if (!note) return;
    const away = (e: PointerEvent) => { if (!noteRef.current?.contains(e.target as Node)) setNote(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setNote(false); };
    const t = window.setTimeout(() => document.addEventListener('pointerdown', away)); // not the tap that opened it
    document.addEventListener('keydown', esc);
    return () => { window.clearTimeout(t); document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [note]);
  useEffect(() => { if (!locked) setNote(false); }, [locked]);

  return (
    <div className={cx('practice-switches', locked && 'is-locked')}>
      <div className="practice-switches__row">
        <span className="practice-switches__label">Play</span>
        {MODE_LIST.map((m) => (
          <button key={m} type="button" className={`practice-preset game-btn--${m}`} aria-pressed={preset === m}
            aria-disabled={locked || undefined} onClick={() => choose(PRACTICE_PRESETS[m])}>
            <GameIcon game={m} size={16} />{MODES[m].label}
          </button>
        ))}
      </div>
      <div className="practice-switches__row">
        <span className="practice-switches__label">Make your own</span>
        <PillGroup label="Marks" unavailable={locked} value={setup.perSpot ? 'spots' : 'totals'} onChange={(v) => choose(withMarks(setup, v === 'spots'))}
          options={[{ value: 'spots', label: 'Each ship' }, { value: 'totals', label: 'Totals' }]} />
      </div>
      <div className="practice-switches__row">
        <span className="practice-switches__label">Spots</span>
        <PillGroup label="Spots" unavailable={locked} value={String(setup.slots)} onChange={(v) => choose({ ...setup, slots: Number(v) })}
          options={spotsFor(setup.perSpot).map((n) => ({ value: String(n), label: String(n), className: `spots-pill spots-pill--${n}` }))} />
        <span className="practice-switches__count">{practiceGuesses(setup)} guesses</span>
      </div>
      <PracticeChest />
      {onMentor && <button type="button" className="link-btn practice-switches__mentor" onClick={onMentor}>Back to Mentor</button>}
      {note && (
        <div ref={noteRef} className="practice-switches__note" role="status">
          Start a new game to change these.
          <button type="button" className="primary-btn primary-btn--small" onClick={() => { setNote(false); onNewGame(); }}>New game</button>
        </div>
      )}
    </div>
  );
}
