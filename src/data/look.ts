// Light, Dark, Storm or Auto. Dark is "dusk": a muted steel-blue harbor with darker water, while the cards stay light.
// Storm is a true dark mode (Dec 18): near-black with a plum undertone, dark cards, a grey-blue storm glow.
// The choice is the player's (prefs.ts, set on the fleet screen); Auto follows the device's own dark setting.
// app/harborLight.ts paints it (data-look="dark" on the <html> tag, for theme.css).
import { loadPrefs, savePrefs } from './prefs';
import type { Look } from '../model/settings';

export const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function currentLook(): Look { return loadPrefs().look; }

// Is the harbor dark right now (dusk or storm)?
export function isDark(look: Look = currentLook()): boolean {
  if (look === 'dark' || look === 'storm') return true;
  if (look === 'light') return false;
  return !!darkQuery()?.matches;
}


export function setLook(look: Look) {
  savePrefs({ ...loadPrefs(), look });
}
