// The teaching ring (rules/harborTeaching.ts): a soft pulsing white oval around one thing in the harbor, inviting the
// first tap. It's drawn inside the scene, right after the thing it circles, so whatever stands in front of that thing
// (the pier boat in front of the fleet, say) stays in front of the ring too. Things swim and bob, so it follows its
// thing each frame while it shows (only on a player's first days). It never takes a tap: the thing under it does.
import { useEffect, useRef } from 'react';

const ROOM = 10;    // how far the ring sits outside its thing (scene units)
const SMALLEST = 28; // the ring's smallest half-width and half-height

export function TapRing({ selector }: { selector: string }) {
  const ring = useRef<SVGGElement>(null);
  useEffect(() => {
    let frame = 0;
    const follow = () => {
      const g = ring.current;
      const svg = g?.ownerSVGElement;
      const thing = svg?.querySelector(selector);
      const toScene = svg?.getScreenCTM()?.inverse();
      if (g && thing && toScene) {
        const r = thing.getBoundingClientRect();
        const a = new DOMPoint(r.left, r.top).matrixTransform(toScene);
        const b = new DOMPoint(r.right, r.bottom).matrixTransform(toScene);
        const rx = Math.max(SMALLEST, (b.x - a.x) / 2 + ROOM), ry = Math.max(SMALLEST, (b.y - a.y) / 2 + ROOM);
        for (const e of g.querySelectorAll('ellipse')) {
          e.setAttribute('cx', String((a.x + b.x) / 2)); e.setAttribute('cy', String((a.y + b.y) / 2));
          e.setAttribute('rx', String(rx)); e.setAttribute('ry', String(ry));
        }
        g.style.visibility = '';
      } else if (g) g.style.visibility = 'hidden';
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [selector]);
  return (
    <g ref={ring} className="tap-ring" style={{ visibility: 'hidden' }}>
      <ellipse className="tap-ring__glow" />
      <ellipse className="tap-ring__line" />
    </g>
  );
}
