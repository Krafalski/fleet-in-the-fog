// Today's animal in the harbor (a win brings one). Where it goes and how it swims: layout.ts (ANIMALS).
// Groups, each with one job: .animal places it, .swim carries it across the harbor, .trip is a once-per-crossing
// errand (the turtle's swim up to the surface), .move is its own motion (styles/animations.css, the harbor scene).
import { useEffect, useState, type CSSProperties } from 'react';
import { Creature, LifeRing, SealBall } from '../../art/Creature';
import { Scenery } from '../../art/Scenery';
import type { AnimalPlace, ShorePlaces, Stage } from './layout';
import type { Shore } from '../../rules/harbor';
import type { BaseMode, CreatureKind } from '../../model/ids';

// count: how many have been sighted; that many come, up to the place's members.
// kind: an animal, or a moment award ('albatross' is drawn with the scenery, the rest are creatures).
// harbor: which game's harbor (the Open Sea draws some animals its own way).
// turn: the orca is here today, and they take turns on this path (TrainingVisitors.tsx: HarborOrca).
export function HarborAnimal({ kind, place, count = 1, harbor = 'easy', turn = false }:
  { kind: CreatureKind | 'albatross'; place: AnimalPlace; count?: number; harbor?: BaseMode; turn?: boolean }) {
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
  const art = (m: { size: number; shade?: number }) => draw(kind, m.size, harbor, m.shade);
  return (
    <g className={`animal animal--${kind}`} transform={`translate(${at.x} ${at.y})`}
      style={{ ...(surface ? { '--rise': `${-surface}px` } : {}), ...(dropAt !== null ? { '--drop': `${dropAt}s` } : {}),
        ...(deep ? { '--deep': `${deep}px` } : {}) } as CSSProperties}>
      <g className={swim ? (turn ? 'swim is-turn' : 'swim') : undefined} style={swimStyle}>
        {members.slice(0, Math.max(1, count)).map((m, i) => (
          <g key={i} transform={`translate(${m.dx} ${m.dy})`}>
            <g className="trip">
              <g className="move">
                {facing === 'left'
                  ? <g transform={`translate(${40 * m.size} 0) scale(-1 1)`}>{art(m)}</g>
                  : art(m)}
              </g>
            </g>
          </g>
        ))}
        {/* Bubble rings from the mouth (the beluga's: 39, 15 in its 40 × 32 drawing), rising to the surface. */}
        {/* In the Open Sea they shimmer: three pastel rings in one, like the inside of a shell. */}
        {rings && [1, 2, 3].map((i) => (
          <g key={i} className={`ring ring--${i}`}>
            {harbor === 'hard'
              ? [8, 6.4, 4.8].map((rx, j) => <ellipse key={j} className={`shell-${j + 1}`} cx={39 * members[0].size} cy={15 * members[0].size} rx={rx} ry={rx * 0.42} />)
              : <ellipse cx={39 * members[0].size} cy={15 * members[0].size} rx={8} ry={3.4} />}
          </g>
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
  if (shore.show === 'resident') return <ShoreResident kind={shore.kind} place={places.resident} />;
  return (
    <g className="shadows">
      {places.shadows.slice(0, shore.count).map((m, i) => (
        <g key={i} transform={`translate(${m.dx} ${m.dy})`}><Creature kind={shore.kind} size={m.size} /></g>
      ))}
    </g>
  );
}

// The starfish or sand dollar resting on the sand does its card's move now and then: the starfish curls and
// uncurls its arms, the sand dollar turns all the way round and back (styles/animations.css, .shore-resident). One
// move, then a rest of 1 to 5 seconds, picked at random each time, so it never looks like a clock. Still with
// reduced motion.
const SHORE_MOVE_MS = { starfish: 6400, sanddollar: 6500 };
const shoreRestMs = (random = Math.random()) => 1000 + Math.round(random * 4000);
function ShoreResident({ kind, place }: { kind: Shore['kind']; place: AnimalPlace }) {
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setMoving(!moving), moving ? SHORE_MOVE_MS[kind] : shoreRestMs());
    return () => window.clearTimeout(t);
  }, [moving, kind]);
  return <g className={moving ? 'shore-resident is-moving' : 'shore-resident'}><HarborAnimal kind={kind} place={place} /></g>;
}

// The leafy sea dragon sheds a few leaves as it passes: each lets go at the same point of every crossing, drifts down
// rocking side to side, and settles on the sand in the same spot each time (styles/animations.css: harborLeaf).
// when: how far along the crossing each one lets go (0 to 1).
const LEAF = 'M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z'; // one leaflet, as on the sea dragon's fronds
export function ShedLeaves({ place, sand, when = [0.12, 0.22, 0.34, 0.46, 0.58, 0.7] }: { place: AnimalPlace; sand: number; when?: number[] }) {
  const { at, swim, members } = place;
  if (!swim) return null;
  const size = members[0].size;
  return (
    <g className="shed-leaves">
      {when.map((f, i) => {
        // Where the sea dragon is at that moment (its middle; it may be mirrored, so measure from the drawing's middle).
        const x = at.x + swim.from + (swim.to - swim.from) * f + 20 * size;
        const y = at.y + 16 * size;
        const delay = (f - swim.start) * swim.seconds;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="leaf" style={{ '--fall': `${sand - y - 4 + i * 3}px`, '--seconds': `${swim.seconds}s`, '--delay': `${delay}s`,
              '--drift': `${i % 2 ? -10 : 12}px` } as CSSProperties}>
              <path d={LEAF} transform={`scale(${size * 2.2}) rotate(${i * 50 - 30})`} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

