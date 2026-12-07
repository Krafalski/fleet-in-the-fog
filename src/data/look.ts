// Light, Dark or Auto. Dark is "dusk": a muted steel-blue harbor with darker water, while the cards stay light.
// The choice is the player's (prefs.ts, set on the fleet screen); Auto follows the device's own dark setting.
// app/harborLight.ts paints it (data-look="dark" on the <html> tag, for theme.css).
import { loadPrefs, savePrefs } from './prefs';
import type { Look } from '../model/settings';

export const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function currentLook(): Look { return loadPrefs().look; }

// Is the harbor at dusk right now?
export function isDark(look: Look = currentLook()): boolean {
  if (look === 'dark') return true;
  if (look === 'light') return false;
  return !!darkQuery()?.matches;
}


export function setLook(look: Look) {
  savePrefs({ ...loadPrefs(), look });
}
