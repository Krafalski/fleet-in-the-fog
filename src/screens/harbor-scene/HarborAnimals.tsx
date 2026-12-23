// Today's animal in the harbor (a win brings one). Where it goes and how it swims: layout.ts (ANIMALS).
// Groups, each with one job: .animal places it, .swim carries it across the harbor, .trip is a once-per-crossing
// errand (the turtle's swim up to the surface), .move is its own motion (styles/animations.css, the harbor scene).
import type { CSSProperties } from 'react';
import { Creature, LifeRing, SealBall } from '../../art/Creature';
import { Scenery } from '../../art/Scenery';
import type { AnimalPlace, ShorePlaces, Stage } from './layout';
import type { Shore } from '../../rules/harbor';
import type { BaseMode, CreatureKind } from '../../model/ids';

// count: how many have been sighted; that many come, up to the place's members.
// kind: an animal, or a moment award ('albatross' is drawn with the scenery, the rest are creatures).
// harbor: which game's harbor (the Open Sea draws some animals its own way).
export function HarborAnimal({ kind, place, count = 1, harbor = 'easy' }:
  { kind: CreatureKind | 'albatross'; place: AnimalPlace; count?: number; harbor?: BaseMode }) {
  const { at, swim, members, surface, rings, facing, drop, deep } = place;
  // The rescue dolphin's life ring: when (in its first pass) the ring on the dolphin reaches the drop spot.
  // The ring sits 18.6 units in from the dolphin's left edge (21.4 in its drawing, mirrored).
  const size0 = members[0].size;
  const dropAt = drop && swim ? ((swim.from - (drop.x - 18.6 * size0 - at.x)) / (swim.from - swim.to)) * swim.seconds : null;
  const swimStyle = swim && ({
    '--from': `${swim.from}px`, '--to': `${swim.to}px`, '--seconds': `${swim.seconds}s`,
    '--start': `${-swim.start * swim.seconds}s`,
    // With reduced motion it rests a third of the way along its path: animals on the left, visitors and dolphins
    // (who swim the other way) on the right, so they don't pile up at one edge.
    '--rest': `${swim.from + (swim.to - swim.from) * 0.3}px`,
  } as CSSProperties);
  return (
    <g className={`animal animal--${kind}`} transform={`translate(${at.x} ${at.y})`}
      style={{ ...(surface ? { '--rise': `${-surface}px` } : {}), ...(dropAt !== null ? { '--drop': `${dropAt}s` } : {}),
        ...(deep ? { '--deep': `${deep}px` } : {}) } as CSSProperties}>
      <g className={swim ? 'swim' : undefined} style={swimStyle}>
        {members.slice(0, Math.max(1, count)).map((m, i) => (
          <g key={i} transform={`translate(${m.dx} ${m.dy})`}>
            <g className="trip">
              <g className="move">
                {facing === 'left'
                  ? <g transform={`translate(${40 * m.size} 0) scale(-1 1)`}>{draw(kind, m.size, harbor, m.shade)}</g>
                  : draw(kind, m.size, harbor, m.shade)}
              </g>
            </g>
          </g>
        ))}
        {/* Bubble rings from the mouth (the beluga's: 39, 15 in its 40 × 32 drawing), rising to the surface. */}
        {rings && [0, 1, 2].map((i) => (
          <ellipse key={i} className="ring" cx={39 * members[0].size} cy={15 * members[0].size} rx={8} ry={3.4} />
        ))}
      </g>
      {/* The life ring left behind, floating by your boat (placed in the scene, so the group's corner is undone). */}
      {drop && (
        <g className="dropped-ring" transform={`translate(${drop.x - at.x - 21.4 * size0} ${drop.y - at.y - 23 * size0})`}>
          <g className="move"><g transform={`scale(${size0})`}><LifeRing /></g></g>
        </g>
      )}
    </g>
  );
}

const draw = (kind: CreatureKind | 'albatross', size: number, harbor: BaseMode = 'easy', shade = 0) =>
  kind === 'albatross' ? <Scenery kind="albatross" size={size} /> : <Creature kind={kind} size={size} harbor={harbor} shade={shade} />;

// The seal's ball: it drops from the lighthouse lamp onto his nose, he bops it back up, and it vanishes into the lamp
// again. Placed at its spot on his nose; --lx, --ly say how far away the lamp is (styles/animations.css).
const NOSE = { x: 35.6, y: 6.6 }; // where the ball sits in the seal's 40 × 32 drawing
export function SealBallFlight({ place, stage }: { place: AnimalPlace; stage: Stage }) {
  const size = place.members[0].size;
  const nose = { x: place.at.x + NOSE.x * size, y: place.at.y + NOSE.y * size };
  const lamp = { x: stage.lighthouse.x, y: stage.lighthouse.base - 143 * stage.lighthouse.scale };
  const k = size * (place.ball ?? 1);
  return (
    <g className="seal-ball" transform={`translate(${nose.x} ${nose.y})`}
      style={{ '--lx': `${lamp.x - nose.x}px`, '--ly': `${lamp.y - nose.y}px` } as CSSProperties}>
      <g className="ball-x"><g className="ball-y">
        <g transform={`scale(${k}) translate(${-NOSE.x} ${-NOSE.y})`}><SealBall /></g>
      </g></g>
    </g>
  );
}

// The starfish (Bay) or sand dollar (Open Sea) on the sand: pale shadows, the day's parade, or the one that stays.
export function HarborShore({ shore, places }: { shore: Shore; places: ShorePlaces }) {
  if (shore.show === 'parade') return <HarborAnimal kind={shore.kind} place={places.parade} count={5} />;
  if (shore.show === 'resident') return <HarborAnimal kind={shore.kind} place={places.resident} />;
  return (
    <g className="shadows">
      {places.shadows.slice(0, shore.count).map((m, i) => (
        <g key={i} transform={`translate(${m.dx} ${m.dy})`}><Creature kind={shore.kind} size={m.size} /></g>
      ))}
    </g>
  );
}
