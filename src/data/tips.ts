// Descriptions: the explanation lines (how each mode works, "4 ships are out in the fog", the fleet screen's
// section notes). New players see them; after 4 wins (any mix of Bay and Open Sea) they fade out of sight to keep
// the screens calm. They keep their space, so nothing moves. The choice on the fleet screen overrides this.
// Each description is drawn by game-pieces/Description.tsx, which asks descriptionsShown().
import { loadPrefs, savePrefs } from './prefs';
import type { Descriptions } from '../model/settings';

export const QUIET_AFTER_WINS = 4;

export function descriptionsShown(prefs = loadPrefs()): boolean {
  if (prefs.descriptions === 'on') return true;
  if (prefs.descriptions === 'off') return false;
  return prefs.winsSeen < QUIET_AFTER_WINS;
}


// Called with the player's total wins whenever they're loaded.
export function noteWins(wins: number) {
  const prefs = loadPrefs();
  if (prefs.winsSeen !== wins) savePrefs({ ...prefs, winsSeen: wins });
}

export function setDescriptions(choice: Descriptions) {
  savePrefs({ ...loadPrefs(), descriptions: choice });
}

