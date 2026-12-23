// The harbor scene: a small painted harbor telling the story of a daily game (docs/HARBOR-PLAN.md).
// Who is in it comes from the rules (rules/harbor.ts: the cast); where they go, from the layout table (layout.ts).
// The drawing scales to fill its box; the sky and the sides give way first, the water and the land stay.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { harborStory } from './harborStory';
import { SceneFilters } from './SceneFilters';
import { HarborBackdrop } from './HarborBackdrop';
import { HarborFleet, PlacedBoat } from './HarborBoats';
import { HarborAnimal, HarborShore, SealBallFlight, ShedLeaves } from './HarborAnimals';
import { ANIMALS, AWARDS, animalPlace, BOATS, PARROT, SHORE, STAGES, visitorPlace, type Frame } from './layout';
import { Scenery } from '../../art/Scenery';
import { SHARE_PARROT } from '../../rules/sightings';
import { useFrame } from './useFrame';
import type { BoatKind } from '../../art/Boat';
import type { HarborCast } from '../../rules/harbor';

type Props = {
  cast: HarborCast;
  frame?: Frame; // the preview page picks one; elsewhere it follows the box's shape
  parrot?: boolean; // the result was copied to share: the parrot perches by the lighthouse
};

export function HarborScene({ cast, frame: forced, parrot = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useFrame(box, forced);
  const stage = STAGES[frame];
  const boats = BOATS[frame];
  const whale = cast.kind === 'win' && cast.animal === 'whale'; // the big show: everything gets shoved aside
  // The seal sits on his rock, as the day's animal or a weekend visitor; the crab makes room for him.
  const seal = cast.kind === 'win' && (cast.animal === 'seal' || cast.visitor === 'seal');
  const visitor = cast.kind === 'win' && cast.visitor && cast.visitor !== cast.animal
    ? visitorPlace(frame, cast.visitor, cast.animal ? animalPlace(frame, cast.animal) : null) : null;
  // Motion pauses while nobody can see it (the tab hidden, or the harbor scrolled out of view): saves battery.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = box.current;
    let hidden = document.hidden, away = false;
    const update = () => setPaused(hidden || away);
    const onVisibility = () => { hidden = document.hidden; update(); };
    document.addEventListener('visibilitychange', onVisibility);
    const watch = typeof IntersectionObserver !== 'undefined' && el
      ? new IntersectionObserver(([e]) => { away = !e.isIntersecting; update(); }) : null;
    if (watch && el) watch.observe(el);
    return () => { document.removeEventListener('visibilitychange', onVisibility); watch?.disconnect(); };
  }, []);
  return (
    <div ref={box} className="harbor-scene" data-frame={frame} data-cast={cast.kind} data-whale={whale || undefined} data-paused={paused || undefined}>
      {/* Screen readers get the story in words; the drawing itself is hidden from them. */}
      <p className="visually-hidden">{harborStory(cast)}</p>
      <svg className="drawing" viewBox={`0 0 ${stage.w} ${stage.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <SceneFilters />
        <HarborBackdrop stage={stage} />
        {cast.kind === 'loss' && (
          <>
            {cast.awards.map((k) => AWARDS[frame][k] && <HarborAnimal key={k} kind={k === 'albatross' ? 'albatross' : k} place={AWARDS[frame][k]!} />)}
            {/* The ghost ship, the star of a loss, haunting the empty harbor (styles/animations.css: the haunting). */}
            <g className="haunting" style={{ '--right': `${boats.ghost.right}px`, '--left': `${boats.ghost.left}px`, '--up': `${-boats.ghost.up}px` } as CSSProperties}>
              <PlacedBoat kind="ghost" look={cast.ghost.look} spot={boats.ghost.spot} className="ghost-ship" />
            </g>
          </>
        )}
        {cast.kind === 'win' && (
          <>
            {cast.next && <PlacedBoat kind={cast.next.kind as BoatKind} look={cast.next.look} spot={boats.next} className="next-boat" />}
            <HarborFleet fleet={cast.fleet} spots={boats.fleet} shoves={whale ? boats.whale.fleet : undefined} />
            {cast.shore && <HarborShore shore={cast.shore} places={SHORE[frame]} />}
            {cast.awards.map((k) => {
              const place = AWARDS[frame][k];
              if (!place) return null;
              // Some make room for the seal on his rock (the crab moves onto the pier).
              const spot = seal && place.ifSeal ? { ...place, at: place.ifSeal } : place;
              return <HarborAnimal key={k} kind={k === 'albatross' ? 'albatross' : k} place={spot} />;
            })}
            {/* The Open Sea's seahorses always come as the whole rainbow school; elsewhere, one more each time it's sighted. */}
            {cast.animal && <HarborAnimal kind={cast.animal} place={animalPlace(frame, cast.animal)} harbor={cast.harbor}
              count={cast.animal === 'seahorse' && cast.harbor === 'hard' ? Infinity : cast.sighted} />}
            {/* The day's visitor, the other way: passing above or below the day's animal (layout.ts: visitorPlace). */}
            {visitor && <HarborAnimal kind={cast.visitor!} place={visitor} harbor={cast.harbor} />}
            {visitor && cast.visitor === 'seadragon' && <ShedLeaves place={visitor} sand={stage.sand} />}
            {seal && ANIMALS[frame].seal && <SealBallFlight place={ANIMALS[frame].seal!} stage={stage} />}
            {cast.pier && <PlacedBoat kind={cast.pier.kind as BoatKind} look={cast.pier.look} spot={boats.pier}
              className={cast.arriving ? 'pier-boat is-arriving' : 'pier-boat'} from={stage.w - boats.pier.x + 20}
              shove={whale ? boats.whale.pier : undefined} />}
            {/* The dolphins swim in front of the boats. */}
            {cast.dolphins && ANIMALS[frame][cast.dolphins.kind] &&
              <HarborAnimal kind={cast.dolphins.kind} place={ANIMALS[frame][cast.dolphins.kind]!} count={cast.dolphins.count} />}
          </>
        )}
        {/* Copied to share: the parrot flies in to the grass by the lighthouse (styles/animations.css: harborParrot). */}
        {parrot && (
          <g className="parrot" transform={`translate(${PARROT[frame].x} ${PARROT[frame].y})`}>
            <g className="move"><Scenery kind={SHARE_PARROT} size={PARROT[frame].size} /></g>
          </g>
        )}
      </svg>
    </div>
  );
}
