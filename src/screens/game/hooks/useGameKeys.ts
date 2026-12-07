// Keyboard play (desktop): Y P R G B C place ships, ← → choose a spot, Enter logs a full row,
// Backspace/Delete clears the chosen spot (or takes the last ship off).
// Quiet while `paused` (a pop-up is open, the Replay question is showing, the end banner is on), once the game is
// over, with Cmd/Ctrl/Alt held, or while typing in a field.
import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { MODES } from '../../../rules/game';
import { canLogGuess } from '../../../rules/reducer';
import type { Action } from '../../../rules/reducer';
import type { Mode, Ship } from '../../../model/ids';
import type { GameState } from '../../../model/game';

// Keyboard letters, in ship order: Yellow fisher, Purple junk, Red mailboat, Green schooner, Blue tug, Coral yacht.
const SHIP_KEYS = ['y', 'p', 'r', 'g', 'b', 'c'];

export function useGameKeys(state: GameState, mode: Mode, paused: boolean, dispatch: Dispatch<Action>, logGuess: () => void) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || state.status !== 'playing' || paused) return;
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'TEXTAREA' || target.isContentEditable
        || (target.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'range'].includes((target as HTMLInputElement).type)));
      if (typing) return; // switches and buttons don't count: after tapping one, the letters still play
      const key = e.key.toLowerCase();
      const ship = SHIP_KEYS.indexOf(key);
      if (ship !== -1 && ship < MODES[mode].ships) {
        e.preventDefault();
        dispatch({ type: 'PICK_SHIP', ship: ship as Ship, advance: true });
      } else if (e.key === 'Enter') {
        if (!canLogGuess(state)) return;
        e.preventDefault();
        logGuess();
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE' });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        dispatch({ type: 'MOVE_CURSOR', by: e.key === 'ArrowLeft' ? -1 : 1 });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // every render, so it always sees the current row
}
