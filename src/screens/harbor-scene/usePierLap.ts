// The pier boat's lap (docs/mockups/pier-lap.png): tap it, read its note, and once the note has faded the boat
// pulls up its anchor, sails out to sea (off to the right: left is land), turns, and comes back to the pier. One lap
// per tap, never on a loop; a tap while it's out changes nothing. With reduced motion there's no lap.
import { useEffect, useRef, useState } from 'react';
import { NOTE_MS } from './useTapNotes';

export const LAP_MS = 9000; // anchor up, out, turn, back (styles/animations.css: harborLap)

export function usePierLap(arriving: boolean) {
  const [lapping, setLapping] = useState(false);
  const wait = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  useEffect(() => {
    if (!lapping) return;
    const t = window.setTimeout(() => setLapping(false), LAP_MS);
    return () => window.clearTimeout(t);
  }, [lapping]);

  function start() {
    if (arriving || lapping || wait.current !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wait.current = window.setTimeout(() => { wait.current = undefined; setLapping(true); }, NOTE_MS);
  }
  return { lapping, start };
}
