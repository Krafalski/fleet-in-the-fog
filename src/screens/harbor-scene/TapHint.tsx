// The "Tap anything in the harbor" pill (rules/harborTeaching.ts), until the first tap. Some views crop the harbor's
// top (the results show it behind the card, filling the screen), so the pill sits at the top of the part in view.
import { useLayoutEffect, useRef, useState } from 'react';

const GAP = 12;

export function TapHint() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [top, setTop] = useState(GAP);
  // Followed each frame while it shows (the harbor slides and scrolls under it; only on a player's first days).
  useLayoutEffect(() => {
    let frame = 0;
    const place = () => {
      const scene = ref.current?.parentElement;
      if (scene) {
        const sceneTop = scene.getBoundingClientRect().top;
        let shownTop = Math.max(0, sceneTop);
        for (let el = scene.parentElement; el; el = el.parentElement) {
          if (getComputedStyle(el).overflow !== 'visible') shownTop = Math.max(shownTop, el.getBoundingClientRect().top);
        }
        const next = Math.round(shownTop - sceneTop + GAP);
        setTop((was) => (was === next ? was : next));
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, []);
  return <p ref={ref} className="harbor-scene__tap-hint" style={{ top }} aria-hidden="true">Tap anything in the harbor</p>;
}
