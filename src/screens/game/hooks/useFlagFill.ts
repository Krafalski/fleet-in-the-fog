// A ● note flag puts its ship in the same spot of the row being built, after a short pause, so tapping through the
// flags to reach another one doesn't drop ships in on the way. The reducer's FLAG_FILL only fills when the flag is
// still ● and the spot is still empty when the pause ends; after that, each new row starts with it (rules/reducer.ts
// fillFromFlags). Settings can turn it off (prefs.flagFill).
import { useEffect, useRef } from 'react';
import type { Dispatch } from 'react';
import type { Action } from '../../../rules/reducer';
import { loadPrefs } from '../../../data/prefs';

export const FLAG_FILL_MS = 900;

export function useFlagFill(dispatch: Dispatch<Action>) {
  const timers = useRef(new Map<string, number>());
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);

  // Tap a finished row's ship: the next flag, then (when on) a fill once the taps on that ship stop.
  return (row: number, spot: number) => {
    dispatch({ type: 'NOTE', row, spot });
    if (!loadPrefs().flagFill) return;
    const key = `${row}:${spot}`;
    window.clearTimeout(timers.current.get(key));
    timers.current.set(key, window.setTimeout(() => {
      timers.current.delete(key);
      dispatch({ type: 'FLAG_FILL', row, spot });
    }, FLAG_FILL_MS));
  };
}
