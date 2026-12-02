// Light, Dark or Auto. Dark is "dusk": a muted steel-blue harbor with darker water, while the cards stay light.
// The choice is the player's (prefs.ts, set on the fleet screen); Auto follows the device's own dark setting.
// It works by putting data-look="dusk" on the <html> tag; theme.css and app.css do the rest.
import { loadPrefs, savePrefs } from './prefs';
import type { Look } from './prefs';

const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function currentLook(): Look { return loadPrefs().look; }

// Is the harbor at dusk right now?
export function isDusk(look: Look = currentLook()): boolean {
  if (look === 'dark') return true;
  if (look === 'light') return false;
  return !!darkQuery()?.matches;
}

export function applyLook(look: Look = currentLook()) {
  if (typeof document === 'undefined') return;
  if (isDusk(look)) document.documentElement.dataset.look = 'dusk';
  else delete document.documentElement.dataset.look;
}

export function setLook(look: Look) {
  savePrefs({ ...loadPrefs(), look });
  applyLook(look);
}

// Keep Auto in step when the device switches between light and dark. Returns a function that stops watching.
export function watchLook(): () => void {
  const q = darkQuery();
  if (!q) return () => {};
  const onChange = () => applyLook();
  q.addEventListener?.('change', onChange);
  return () => q.removeEventListener?.('change', onChange);
}

// Set it as soon as this file loads, before the first paint, so the page doesn't flash light first.
applyLook();
