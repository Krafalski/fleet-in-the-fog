// Which frame the harbor uses, from its own shape: 'wide' when it's clearly wider than tall (an iPad on its side,
// a desktop), 'tall' otherwise (phones, an iPad held upright). Follows the box as it changes, so turning an
// iPad just works.
import { useEffect, useState, type RefObject } from 'react';
import type { Frame } from './layout';

const WIDE_FROM = 1.2; // width / height at which the wide frame takes over

export function useFrame(ref: RefObject<HTMLElement | null>, forced?: Frame): Frame {
  const [frame, setFrame] = useState<Frame>(forced ?? 'tall');
  useEffect(() => {
    const box = ref.current;
    if (forced || !box || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (height > 0) setFrame(width / height >= WIDE_FROM ? 'wide' : 'tall');
    });
    watch.observe(box);
    return () => watch.disconnect();
  }, [ref, forced]);
  return forced ?? frame;
}
