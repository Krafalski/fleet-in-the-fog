// The albatross's big moment: when a guess brings one (every ship right, every spot wrong), a large
// albatross glides in from the right, the opposite way to the No match plane, hangs over the board for a moment,
// then flies down to its place by the score (FogAnimal), where it stays until the next guess.
// On the first row it's a lobster instead, and the lobster climbs in (LobsterClimb).
// Decoration over the game, never in the way of a tap; FogAnimal says it in words for screen readers.
// With reduced motion it simply fades in at its place on the fog card.
import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../../../ui/cx';
import { loadPrefs } from '../../../data/prefs';
import { Scenery } from '../../../art/Scenery';

const LANDINGS = new Set(['albatrossArrive', 'albatrossArriveStill']);

// landOn: the fog card's spot it flies into. leaving: the next row came first, so it fades out where it is.
export function AlbatrossFlight({ landOn, onDone, leaving = false }: { landOn: string; onDone?: () => void; leaving?: boolean }) {
  const [still] = useState(() => !loadPrefs().animalMoves); // its move turned off in Settings: it just appears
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
    <div className={cx('albatross-flight', still && 'is-still', leaving && 'is-leaving')} aria-hidden="true">
      <div ref={bird} className="albatross-flight__bird"
        onAnimationEnd={(e) => { if (e.target === e.currentTarget && LANDINGS.has(e.animationName)) onDone?.(); }}>
        <div className="albatross-flight__turn">
          <Scenery kind="albatross" size={4.2} />
        </div>
      </div>
    </div>
  );
}
