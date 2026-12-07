// Scrolls an element into view once `when` turns true (a jump, not a slide): for opening a screen right at one
// thing. Returns the ref to put on that element.
import { useEffect, useRef } from 'react';

export function useScrollTo<T extends HTMLElement>(when: boolean, block: 'start' | 'center' = 'start') {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!when) return;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ block }), 80); // after the page has settled
    return () => window.clearTimeout(t);
  }, [when, block]);
  return ref;
}
