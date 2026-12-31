// A press held for `ms` (touch, pen or mouse) runs `onHold` once. Letting go, sliding off or scrolling first cancels it.
// Spread the returned handlers on the element to hold.
import { useEffect, useRef } from 'react';

export function useLongPress(onHold: () => void, ms = 2000) {
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => { window.clearTimeout(timer.current); timer.current = undefined; };
  useEffect(() => cancel, []);
  return {
    onPointerDown: () => { cancel(); timer.current = window.setTimeout(() => { timer.current = undefined; onHold(); }, ms); },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(), // no long-press menu on a phone or tablet
  };
}
