// The albatross's big moment (Karo, Dec 23): when a guess brings one (every ship right, every spot wrong), a large
// albatross glides in from the right, the opposite way to the No match plane, hangs over the board for a moment,
// then flies down to its place by the score (FogAnimal), where it stays until the next guess.
// On the very first guess it's a lobster instead, and the lobster makes the trip alone.
// Decoration over the game, never in the way of a tap; FogAnimal says it in words for screen readers.
// With reduced motion it simply fades in at its place on the fog card.
import { useLayoutEffect, useRef } from 'react';
import { Scenery } from '../../../art/Scenery';
import { Creature } from '../../../art/Creature';
import type { CreatureKind } from '../../../model/ids';

const LANDINGS = new Set(['albatrossArrive', 'albatrossArriveStill']);

// lobster: the lobster that comes instead of the albatross. landOn: the fog card's spot it flies into.
export function AlbatrossFlight({ lobster = null, landOn, onDone }:
  { lobster?: CreatureKind | null; landOn: string; onDone?: () => void }) {
  const bird = useRef<HTMLDivElement>(null);

  // Where the landing spot is, from the middle of the screen (where the bird hangs), and how small it gets there.
  // The fog card can take a frame or two to show the note, so it looks until the spot is there.
  useLayoutEffect(() => {
    let frame = 0, tries = 0;
    const measure = () => {
      const el = bird.current;
      const spot = document.querySelector(landOn);
      if (!el) return;
      if (!spot) { if (tries++ < 60) frame = requestAnimationFrame(measure); else onDone?.(); return; } // no spot: just appear
      const to = spot.getBoundingClientRect();
      el.style.setProperty('--land-x', `${to.left + to.width / 2 - window.innerWidth / 2}px`);
      el.style.setProperty('--land-y', `${to.top + to.height / 2 - window.innerHeight / 2}px`);
      el.style.setProperty('--land-scale', `${to.width / el.offsetWidth}`);
      el.classList.add('is-ready'); // only now: the flight's keyframes read the landing spot when it starts
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [landOn]); // eslint-disable-line react-hooks/exhaustive-deps -- measured once, when it sets off

  return (
    <div className="albatross-flight" aria-hidden="true">
      <div ref={bird} className={`albatross-flight__bird${lobster ? ' is-lobster' : ''}`}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget && LANDINGS.has(e.animationName)) onDone?.(); }}>
        <div className="albatross-flight__turn">
          {lobster ? <Creature kind={lobster} size={3.4} /> : <Scenery kind="albatross" size={4.2} />}
        </div>
      </div>
    </div>
  );
}
