// Ships greyed in the tray: the ships of a row that found nothing (noMatchShips), ruled out by ✕ flags (see
// flaggedOut), plus long-pressed ones. All stay pickable. A long press also brings a greyed ship back, without
// touching the flags. Greying from a flag waits a moment (so tapping
// through the flags doesn't flicker the tray); coming back is instant.
import { useEffect, useState } from 'react';
import { flaggedOut, noMatchShips } from '../../../rules/reducer';
import type { Ship } from '../../../model/ids';
import type { GameState } from '../../../model/game';

const X_FLAG_GREY_MS = 1200; // how long a ✕ flag has to stay put before its ship greys out

export function useGreyedShips(state: GameState): Ship[] {
  const xShips = flaggedOut(state).join(',');
  const [settledX, setSettledX] = useState(xShips);
  useEffect(() => {
    const now = new Set(xShips ? xShips.split(',') : []);
    setSettledX((prev) => (prev ? prev.split(',') : []).filter((x) => now.has(x)).join(',')); // back right away
    const t = window.setTimeout(() => setSettledX(xShips), X_FLAG_GREY_MS);
    return () => window.clearTimeout(t);
  }, [xShips]);
  const keptIn = state.markedIn ?? [];
  const ruledOut = [...noMatchShips(state), ...(settledX ? settledX.split(',').map(Number) : [])].filter((x) => !keptIn.includes(x));
  return [...new Set([...ruledOut, ...(state.markedOut ?? [])])];
}
