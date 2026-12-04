// Descriptions: the explanation lines (how each mode works, "4 ships are out in the fog", the fleet screen's
// section notes). New players see them; after 4 wins (any mix of Bay and Open Sea) they fade out of sight to keep
// the screens calm. They keep their space, so nothing moves. The choice on the fleet screen overrides this.
// It works by putting data-quiet on the <html> tag; app.css does the rest.
import { loadPrefs, savePrefs } from './prefs';
import type { Descriptions } from './prefs';

export const QUIET_AFTER_WINS = 4;

export function descriptionsShown(prefs = loadPrefs()): boolean {
  if (prefs.descriptions === 'on') return true;
  if (prefs.descriptions === 'off') return false;
  return prefs.winsSeen < QUIET_AFTER_WINS;
}

export function applyDescriptions() {
  if (typeof document === 'undefined') return;
  if (descriptionsShown()) delete document.documentElement.dataset.quiet;
  else document.documentElement.dataset.quiet = '';
}

// Called with the player's total wins whenever they're loaded.
export function noteWins(wins: number) {
  const prefs = loadPrefs();
  if (prefs.winsSeen !== wins) savePrefs({ ...prefs, winsSeen: wins });
  applyDescriptions();
}

export function setDescriptions(choice: Descriptions) {
  savePrefs({ ...loadPrefs(), descriptions: choice });
  applyDescriptions();
}

// Set it as soon as this file loads, from the last known win count, so the text doesn't flash.
applyDescriptions();
