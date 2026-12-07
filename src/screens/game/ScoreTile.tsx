// The score so far, in the fog row: every guess, Lookout and paid Spyglass adds to it as you go, so you see what a
// hint costs before the end. Tap it for what it's made of ("3 guesses + 1 Lookout = 4"); any tap closes that.
// Screen readers hear the number when it changes.
import { useEffect, useState } from 'react';
import { gameScore } from '../../rules/game';
import { totalGuesses } from '../../rules/reducer';
import type { GameState } from '../../model/game';

export function ScoreTile({ state }: { state: GameState }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [open]);
  const guesses = totalGuesses(state);
  const spyPoints = state.spyglassPoints ?? 0;
  const score = gameScore(guesses, state.hintsUsed, spyPoints);
  const parts = [
    `${guesses} ${guesses === 1 ? 'guess' : 'guesses'}`,
    state.hintsUsed ? `${state.hintsUsed} ${state.hintsUsed === 1 ? 'Lookout' : 'Lookouts'}` : '',
    spyPoints ? `${spyPoints} for ${spyPoints > 2 ? 'Spyglasses' : 'a Spyglass'}` : '',
  ].filter(Boolean);
  const breakdown = parts.length > 1 ? `${parts.join(' + ')} = ${score}` : `${parts[0]} so far. Lookouts add 1, paid Spyglasses add 2.`;
  return (
    <div className="score">
      <button type="button" className="score__btn" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} aria-expanded={open} aria-label={`Score ${score}. Tap for the breakdown.`}>
        <small>Score</small><strong aria-live="polite">{score}</strong>
      </button>
      {open && <p className="score__breakdown" role="status">{breakdown}</p>}
    </div>
  );
}
