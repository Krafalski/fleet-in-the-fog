// The game on screen, kept in step with the store: it starts from the saved game when the store can hand it over
// right away (so switching modes never flashes an empty board), loads it properly once, then saves after every change.
import { useEffect, useReducer, useState } from 'react';
import { api } from '../../../data/api';
import { newGame, reducer } from '../../../rules/reducer';
import type { Mode } from '../../../model/ids';

export function useSavedGame(dateKey: string, mode: Mode) {
  const [initial] = useState(() => api.peekGame?.(dateKey, mode) ?? newGame(dateKey, mode));
  const [state, dispatch] = useReducer(reducer, initial);
  // A game that was already finished when the screen opened shows its results without the slide-in.
  const [overAtOpen] = useState(() => initial.status !== 'playing');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    api.loadGame(dateKey, mode).then((saved) => {
      if (cancelled) return;
      dispatch({ type: 'LOAD', state: saved });
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, [dateKey, mode]);
  useEffect(() => {
    if (loaded) api.saveGame(state);
  }, [loaded, state]);
  return { state, dispatch, overAtOpen };
}
