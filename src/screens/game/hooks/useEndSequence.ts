// The moment a game ends: the board holds still (the marks light up, the fog lifts, a banner shows), then fades,
// then the day's results come in (or, in Practice, the result pop-up) and the fog card glides up to its new spot
// instead of jumping. Any tap or key during the hold skips straight to the end.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { END_HOLD_MS } from '../board/Board';

// A win turns quickly and sails slowly home; a loss shrinks into the fog faster. Counted after END_HOLD_MS.
const ENDING_MS = { won: 2700, lost: 1900 } as const;
const END_FADE_MS = 220; // the finished board fades out this long before the results come in

export function useEndSequence(practice: boolean) {
  const [ending, setEnding] = useState(false);     // true for a few seconds right after the last guess
  const [fading, setFading] = useState(false);
  const [endPopup, setEndPopup] = useState(false); // the result pop-up after the end animation
  const endTimer = useRef<number | undefined>(undefined);
  const fadeTimer = useRef<number | undefined>(undefined);
  const fogLineRef = useRef<HTMLDivElement | null>(null);
  const fogTopBefore = useRef<number | null>(null);

  function finish() {
    window.clearTimeout(endTimer.current);
    if (fadeTimer.current !== undefined) return; // already on its way out
    setFading(true);
    fadeTimer.current = window.setTimeout(() => {
      fadeTimer.current = undefined;
      fogTopBefore.current = fogLineRef.current?.getBoundingClientRect().top ?? null;
      setFading(false); setEnding(false); setEndPopup(practice);
    }, END_FADE_MS);
  }
  function start(status: 'won' | 'lost') {
    setEnding(true);
    endTimer.current = window.setTimeout(finish, END_HOLD_MS + ENDING_MS[status]);
  }
  // Back to a game in progress (Replay, Keep trying, New game): no pop-up, no timers left running.
  function reset() {
    setEndPopup(false);
    setEnding(false);
    window.clearTimeout(endTimer.current);
    window.clearTimeout(fadeTimer.current); fadeTimer.current = undefined; setFading(false);
  }
  useEffect(() => () => { window.clearTimeout(endTimer.current); window.clearTimeout(fadeTimer.current); }, []);

  // While the finished board holds and the ships leave, any tap or key skips straight to the results.
  useEffect(() => {
    if (!ending) return;
    const skip = () => finish();
    const t = window.setTimeout(() => { window.addEventListener('pointerdown', skip); window.addEventListener('keydown', skip); }, 300);
    return () => { window.clearTimeout(t); window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); };
  }, [ending]); // eslint-disable-line react-hooks/exhaustive-deps

  // The fog card glides from where it sat over the board to its place above the results (no jump).
  useLayoutEffect(() => {
    const before = fogTopBefore.current, el = fogLineRef.current;
    fogTopBefore.current = null;
    if (ending || before === null || !el || typeof el.animate !== 'function') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const shift = before - el.getBoundingClientRect().top;
    if (Math.abs(shift) > 1) el.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }, [ending]);

  return { ending, fading, endPopup, closePopup: () => setEndPopup(false), fogLineRef, start, reset };
}
