// The harbor win screen (docs/HARBOR-PLAN.md): the harbor scene fills the screen and plays; after a few seconds the
// results roll up over it like movie credits (a sheet). Swipe the sheet down to just enjoy the harbor, or up to see
// the results again (or tap its handle). When the sheet is up, the harbor slides up with it, so the lighthouse, the
// fleet and the pier stay in view above the cards. The results roll up by themselves only the first time a game's
// harbor is shown; after that the sheet stays where the player left it (data/harborSheet.ts).
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { HarborScene } from './HarborScene';
import type { HarborCast } from '../../rules/harbor';
import { rememberSheet, sheetFor } from '../../data/harborSheet';

const ROLL_AFTER = 4000; // ms the harbor plays before the results roll up
const SWIPE = 30;        // px a drag must travel to count as a swipe

// game: which game this harbor is for (its day and mode). parrot: the result was copied to share (the parrot perches
// by the lighthouse).
// onReview: the diver's deep dive (Training for this game). onFleet: the lighthouse's note (Your fleet).
type Props = { game: string; cast: HarborCast; peek: ReactNode; children: ReactNode; parrot?: boolean; onReview?: () => void; onFleet?: () => void };

export function HarborResults({ game, cast, peek, children, parrot = false, onReview, onFleet }: Props) {
  const box = useRef<HTMLElement>(null);
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [shownBefore] = useState(() => sheetFor(game)); // where they left it, if this harbor was shown before
  const [up, setUpNow] = useState(shownBefore ?? !!reduced);
  const touched = useRef(false); // once the player moves the sheet, it's theirs: no more rolling up by itself
  const setUp = (next: boolean) => { setUpNow(next); rememberSheet(game, next); };

  // The first time: bring the harbor fully into view, then roll the results up after a few seconds.
  useEffect(() => {
    if (shownBefore !== null) return;
    rememberSheet(game, !!reduced);
    box.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    const t = window.setTimeout(() => { if (!touched.current) setUp(true); }, ROLL_AFTER);
    return () => window.clearTimeout(t);
  }, [reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  // When the results roll up, focus moves to their heading, so a screen reader announces the result.
  useEffect(() => {
    if (up) box.current?.querySelector<HTMLElement>('.harbor-results__cards h2')?.focus({ preventScroll: true });
  }, [up]);

  // Swipe on the handle: up opens, down closes; a tap toggles.
  const startY = useRef<number | null>(null);
  // The handle keeps the pointer while it's down, so a swipe that leaves the handle still ends here.
  const onDown = (e: PointerEvent<HTMLButtonElement>) => { startY.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); };
  const onUp = (e: PointerEvent) => {
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    startY.current = null;
    touched.current = true;
    setUp(dy < -SWIPE ? true : dy > SWIPE ? false : !up);
  };

  return (
    <section ref={box} className="harbor-results" data-sheet={up ? 'up' : 'down'} aria-label="Today's harbor">
      <div className="harbor-results__stage"><HarborScene cast={cast} parrot={parrot} onReview={onReview} onFleet={onFleet} /></div>
      <div className="harbor-results__sheet">
        <button type="button" className="harbor-results__handle" aria-expanded={up}
          onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { startY.current = null; }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touched.current = true; setUp(!up); } }}>
          <span className="harbor-results__grip" aria-hidden="true" />
          <span className="harbor-results__peek">{peek}</span>
          <span className="visually-hidden">{up ? 'Hide the results' : 'Show the results'}</span>
        </button>
        <div className="harbor-results__cards" inert={!up}>{children}</div>
      </div>
    </section>
  );
}
