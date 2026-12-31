// Paints the harbor light on the page: data-look="dark" (dusk) or "storm" on the <html> tag (theme.css does the colors).
// applyHarborLight runs once before the first paint (main.tsx), so the page never flashes light first;
// useHarborLight keeps it in step when the setting changes or, on Auto, when the device switches.
import { useEffect } from 'react';
import { darkQuery, shownLook } from '../data/look';
import { loadPrefs } from '../data/prefs';
import { usePrefs } from '../data/usePrefs';
import type { Look } from '../model/settings';

export function applyHarborLight(look: Look = loadPrefs().look) {
  const shown = shownLook(look);
  if (shown === 'light') delete document.documentElement.dataset.look;
  else document.documentElement.dataset.look = shown; // 'dark' (dusk), 'storm' or 'poster'
}

export function useHarborLight() {
  const { look } = usePrefs();
  useEffect(() => {
    applyHarborLight(look);
    const q = darkQuery();
    if (!q || look !== 'auto') return;
    const onChange = () => applyHarborLight(look);
    q.addEventListener?.('change', onChange);
    return () => q.removeEventListener?.('change', onChange);
  }, [look]);
}
