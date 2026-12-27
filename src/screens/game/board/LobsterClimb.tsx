// The lobster's way in (an albatross on the first row): instead of flying, it climbs up the right edge of the board,
// using the rows like the rungs of a ladder, swaying a little with each step and pausing on each row, then settles by
// the score (FogAnimal). Decoration only, never in the way of a tap; the line under the fog card says what it is.
// With reduced motion, or its move turned off in Settings, it simply fades in at its place.
import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../../../ui/cx';
import { loadPrefs } from '../../../data/prefs';
import { Creature } from '../../../art/Creature';
import type { CreatureKind } from '../../../model/ids';

const STEP_MS = 650;  // one row's climb
const REST_MS = 250;  // the pause on each rung
const SIZE = 1.4;     // drawn this big while it climbs (the score's spot is smaller: it shrinks as it settles)

// leaving: the next row came first, so it fades out where it is.
type Props = { lobster: CreatureKind; rows: string; landOn: string; onDone?: () => void; leaving?: boolean };

export function LobsterClimb({ lobster, rows, landOn, onDone, leaving = false }: Props) {
  const [still] = useState(() => !loadPrefs().animalMoves); // its move turned off in Settings: it just appears
  const walker = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = walker.current;
    const spot = document.querySelector(landOn);
    const rungs = [...document.querySelectorAll(rows)].map((r) => r.getBoundingClientRect());
    if (!el || !spot || !rungs.length) { onDone?.(); return; }
    const to = spot.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    const right = Math.max(...rungs.map((r) => r.right)) - w;
    // From just under the bottom row, up the right edge to the top of each row in turn, then across to the score.
    const stops = [{ x: right, y: rungs.at(-1)!.bottom }, ...[...rungs].reverse().map((r) => ({ x: right, y: r.top - h * 0.6 }))];
    const end = { x: to.left + to.width / 2 - w / 2, y: to.top + to.height / 2 - h / 2, scale: to.width / w };
    const reduce = still || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at = (p: { x: number; y: number }, turn: number, scale = 1) => ({ transform: `translate(${p.x}px, ${p.y}px) rotate(${turn}deg) scale(${scale})` });

    const frames = reduce
      ? [{ ...at(end, 0, end.scale), opacity: 0 }, { ...at(end, 0, end.scale), opacity: 1 }]
      : [
          ...stops.flatMap((p, i) => (i === 0 ? [at(p, -90)] : [at(p, -90), at(p, -90)])), // climb, then rest on the rung
          at({ x: end.x, y: end.y }, 0, end.scale),
        ];
    const time = reduce ? 400 : stops.length * (STEP_MS + REST_MS) + 900;
    const anim = el.animate(frames, { duration: time, easing: 'ease-in-out', fill: 'forwards' });
    anim.onfinish = () => onDone?.();
    return () => anim.cancel();
  }, [lobster, rows, landOn]); // eslint-disable-line react-hooks/exhaustive-deps -- measured once, when it sets off

  return (
    <div className={cx('lobster-climb', still && 'is-still', leaving && 'is-leaving')} aria-hidden="true">
      <div ref={walker} className="lobster-climb__walker">
        <span className="lobster-climb__sway"><Creature kind={lobster} size={SIZE} /></span>
      </div>
    </div>
  );
}
