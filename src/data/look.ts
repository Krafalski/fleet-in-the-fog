// Light, Dark, Storm, Poster or Auto. Dark is "dusk": a muted steel-blue harbor with darker water, while the cards stay light.
// Storm is a true dark mode: near-black with a plum undertone, dark cards, a grey-blue storm glow.
// The choice is the player's (prefs.ts, set on the fleet screen); Auto follows the device's own dark setting: daytime
// in light mode, Storm in dark mode (Storm is the real dark mode; Dusk stays as a choice of its own).
// Poster is an old travel poster: a sunset over a teal sea, a wooden tray, "Ring it in" on the main button.
// app/harborLight.ts paints it (data-look="dark" or "storm" on the <html> tag, for theme.css).
import { loadPrefs, savePrefs } from './prefs';
import type { Look } from '../model/settings';

export const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function currentLook(): Look { return loadPrefs().look; }

// The harbor light showing right now: Auto settles on daytime or storm, by the device.
// Poster shows only where it's been unlocked (it's unfinished); anywhere else it's the daytime harbor.
export function shownLook(look: Look = currentLook()): Exclude<Look, 'auto'> {
  if (look === 'poster') return loadPrefs().posterUnlocked ? 'poster' : 'light';
  if (look !== 'auto') return look;
  return darkQuery()?.matches ? 'storm' : 'light';
}

// Is the harbor dark right now (dusk or storm)? Poster is a daytime look: a sunset over a teal sea.
export function isDark(look: Look = currentLook()): boolean { const s = shownLook(look); return s === 'dark' || s === 'storm'; }


export function setLook(look: Look) {
  savePrefs({ ...loadPrefs(), look });
}
