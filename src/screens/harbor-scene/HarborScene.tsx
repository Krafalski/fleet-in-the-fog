// The harbor scene: a small painted harbor telling the story of a daily game (docs/HARBOR-PLAN.md).
// Who is in it comes from the rules (rules/harbor.ts: the cast); where they go, from the layout table (layout.ts).
// The drawing scales to fill its box; the sky and the sides give way first, the water and the land stay.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { harborStory, yearBanner } from './harborStory';
import { YearCup, YearPlane } from './YearWin';
import { Buoy } from '../../art/Buoy';
import { SceneFilters } from './SceneFilters';
import { HarborBackdrop } from './HarborBackdrop';
import { HarborFleet, PlacedBoat } from './HarborBoats';
import { HarborAnimal, HarborShore, SealBallFlight, ShedLeaves } from './HarborAnimals';
import { ANIMALS, AWARDS, animalPlace, BOATS, BUOY, DIVER, orcaPlace, PARROT, sharesOrcaPath, SHORE, STAGES, YEAR, nautilusPlace, visitorPlace, type Frame } from './layout';
import { Scenery } from '../../art/Scenery';
import { SHARE_PARROT } from '../../rules/sightings';
import { useFrame } from './useFrame';
import type { BoatKind } from '../../art/Boat';
import { HARBOR_AWARDS, type HarborCast } from '../../rules/harbor';
import { harborNotes } from '../../rules/harborNotes';
import { useTapNotes } from './useTapNotes';
import { usePierLap } from './usePierLap';
import { TapNote } from './TapNote';
import { HarborDiver, HarborOrca, HarborOrcaFin } from './TrainingVisitors';
import { TapHint } from './TapHint';
import { TapRing } from './TapRing';
import { selectorFor } from './useTapNotes';
import { started, tapped, teaching } from '../../rules/harborTeaching';
import { loadPrefs, savePrefs } from '../../data/prefs';
import { usePrefs } from '../../data/usePrefs';
import { todayKey } from '../../data/today';
import { descriptionsShown } from '../../data/tips';

type Props = {
  cast: HarborCast;
  frame?: Frame; // the preview page picks one; elsewhere it follows the box's shape
  parrot?: boolean; // the result was copied to share: the parrot perches by the lighthouse
  onReview?: () => void; // the diver's deep dive: opens Training for this game
  onFleet?: () => void;  // the lighthouse's note: opens Your fleet
};

export function HarborScene({ cast, frame: forced, parrot = false, onReview, onFleet }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useFrame(box, forced);
  const stage = STAGES[frame];
  const boats = BOATS[frame];
  const whale = cast.kind === 'win' && cast.animal === 'whale'; // the big show: everything gets shoved aside
  // The seal sits on his rock, as the day's animal or a weekend visitor; the crab makes room for him.
  const seal = cast.kind === 'win' && (cast.animal === 'seal' || cast.visitor === 'seal');
  const visitor = cast.kind === 'win' && cast.visitor && cast.visitor !== cast.animal
    ? visitorPlace(frame, cast.visitor, cast.animal ? animalPlace(frame, cast.animal) : null) : null;
  // The year's cup: on the day it's won, the year-win scene (every rare animal, the cup bursting up, the biplane);
  // after that the cup rests on the sand, and a tap on it brings the year-win scene back (and another tap goes home).
  const cup = cast.kind === 'win' ? cast.cup : null;
  const [yearView, setYearView] = useState(false);
  const yearOn = !!cup && (cup.moment || yearView);
  const toggleYear = cup && !cup.moment ? () => setYearView((v) => !v) : undefined;
  // Every rare animal comes out (the lobster in this harbor's color).
  const awards = yearOn ? HARBOR_AWARDS.filter((k) => k !== (cast.kind === 'win' && cast.harbor === 'hard' ? 'lobster' : 'bluelobster')) : cast.awards;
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
  // Tap anything to hear what it is (rules/harborNotes.ts; useTapNotes).
  const notes = harborNotes(cast, parrot);
  // On the first days, teach it (rules/harborTeaching.ts): the pill until the first tap, a ring on one thing at a time.
  const today = todayKey();
  const prefs = usePrefs();
  const tips = prefs.harborTips;
  const teach = teaching(tips, today, notes.map((n) => n.key), descriptionsShown(prefs));
  const teachingNow = teach.pill || teach.ring !== null;
  useEffect(() => {
    if (teachingNow && !tips.since) savePrefs({ ...loadPrefs(), harborTips: started(tips, today) });
  }, [teachingNow, tips, today]);
  const lap = usePierLap('arriving' in cast && !!cast.arriving);
  const tap = useTapNotes(box, notes, cast, (key) => {
    const prefs = loadPrefs();
    savePrefs({ ...prefs, harborTips: tapped(prefs.harborTips, key, today) });
    if (key === 'pier') lap.start();
  });
  return (
    <div ref={box} className="harbor-scene" data-frame={frame} data-cast={cast.kind} data-whale={whale || undefined} data-paused={paused || undefined}>
      {/* Screen readers get the story in words; the drawing itself is hidden from them. */}
      <p className="visually-hidden">{harborStory(cast)}</p>
      {toggleYear && (
        <button type="button" className="visually-hidden harbor-scene__year-toggle" onClick={toggleYear}>{yearView ? 'Back to today\'s harbor' : 'See your year-win harbor again'}</button>
      )}
      {/* The same notes for keyboards and screen readers: one button per thing (each shows when it has focus). */}
      <div className="harbor-scene__about" role="group" aria-label="What's in the harbor">
        {notes.map((n) => (
          <button key={n.key} type="button" className="visually-hidden harbor-scene__about-btn" onClick={() => tap.open(n.key)}>{n.title}</button>
        ))}
        {/* The diver's note fades on its own, so keyboards get her deep dive as a button of its own. */}
        {onReview && notes.some((n) => n.action === 'review') && (
          <button type="button" className="visually-hidden harbor-scene__about-btn" onClick={onReview}>Take a deep dive with the diver</button>
        )}
      </div>
      {teach.pill && <TapHint />}
      {tap.shown.map((s) => <TapNote key={s.id} shown={s} onClose={() => tap.close(s.id)} onReview={onReview} onFleet={onFleet} />)}
      {/* The teaching ring is drawn inside the scene (TapRing), just after the thing it circles. */}
      <svg className="drawing" viewBox={`0 0 ${stage.w} ${stage.h}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" onClick={tap.onTap}>
        <SceneFilters />
        <HarborBackdrop stage={stage} />
        {/* The diver behind her rock by the lighthouse: just after the backdrop, so every animal passes in front. */}
        {cast.diver && <HarborDiver spot={DIVER[frame]} />}
        {teach.ring === 'diver' && <TapRing selector={selectorFor('diver', cast)} />}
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
            {/* Its buoy, just in front of it: how many more days or wins to go. */}
            {cast.next && cast.nextBuoy && <g className="harbor-buoy"><Buoy toGo={cast.nextBuoy.toGo} size={BUOY[frame].size} x={BUOY[frame].x} y={BUOY[frame].y} /></g>}
            <HarborFleet fleet={cast.fleet} spots={boats.fleet} shoves={whale ? boats.whale.fleet : undefined} />
            {teach.ring === 'fleet' && <TapRing selector={selectorFor('fleet', cast)} />}
            {cast.shore && <HarborShore shore={cast.shore} places={SHORE[frame]} />}
            {/* The year's cup: bursting up on a year-win day, or resting on the sand (tap it). Drawn early, so every
                animal passes in front of it; only the biplane flies over everything. */}
            {cup && <YearCup key={yearOn ? 'rising' : 'resting'} cup={cup} places={YEAR[frame]} rising={yearOn} onTap={toggleYear} />}
            {/* The orca's fin on the day's animal's turn: far out, so behind the pier boat. */}
            {cast.orca && <HarborOrcaFin place={orcaPlace(frame, cast.animal)} stage={stage} />}
            {/* The pier boat, sailing in or lapping out and back too: behind every animal that swims past it. */}
            {cast.pier && <PlacedBoat kind={cast.pier.kind as BoatKind} look={cast.pier.look} spot={boats.pier}
              className={cast.arriving ? 'pier-boat is-arriving' : lap.lapping ? 'pier-boat is-lap' : 'pier-boat'} from={stage.w - boats.pier.x + 20}
              shove={whale ? boats.whale.pier : undefined}>
              {lap.lapping && <PierAnchor size={boats.pier.size} />}
            </PlacedBoat>}
            {teach.ring === 'pier' && <TapRing selector={selectorFor('pier', cast)} />}
            {awards.map((k) => {
              const place = k === 'nautilus' ? nautilusPlace(frame, visitor) : AWARDS[frame][k];
              if (!place) return null;
              // Some make room for the seal on his rock (the crab moves onto the pier); the albatross flies lower on a
              // year-win day, out of the biplane's way.
              const spot = seal && place.ifSeal ? { ...place, at: place.ifSeal }
                : yearOn && k === 'albatross' ? { ...place, at: { ...place.at, y: YEAR[frame].albatross } } : place;
              return <HarborAnimal key={k} kind={k === 'albatross' ? 'albatross' : k} place={spot} />;
            })}
            {/* The Open Sea's seahorses always come as the whole rainbow school; elsewhere, one more each time it's sighted. */}
            {cast.animal && <HarborAnimal kind={cast.animal} place={animalPlace(frame, cast.animal)} harbor={cast.harbor}
              count={cast.animal === 'seahorse' && cast.harbor === 'hard' ? Infinity : cast.sighted}
              turn={!!cast.orca && sharesOrcaPath(frame, cast.animal)} />}
            {teach.ring === 'animal' && <TapRing selector={selectorFor('animal', cast)} />}
            {/* The day's visitor, the other way: passing above or below the day's animal (layout.ts: visitorPlace). */}
            {visitor && <HarborAnimal kind={cast.visitor!} place={visitor} harbor={cast.harbor} />}
            {visitor && cast.visitor === 'seadragon' && <ShedLeaves place={visitor} sand={stage.sand} />}
            {seal && ANIMALS[frame].seal && <SealBallFlight place={ANIMALS[frame].seal!} stage={stage} />}
            {/* The orca (beat or tied Knuth): she and the day's animal take turns on its path, she goes first. Drawn in
                front of the boats, like every animal, so her leap passes in front of the pier boat. */}
            {cast.orca && <HarborOrca place={orcaPlace(frame, cast.animal)} stage={stage} />}
            {/* The dolphins swim in front of the boats. */}
            {cast.dolphins && ANIMALS[frame][cast.dolphins.kind] &&
              <HarborAnimal kind={cast.dolphins.kind} place={ANIMALS[frame][cast.dolphins.kind]!} count={cast.dolphins.count} />}
          </>
        )}
        {/* The biplane and its banner: the most forward thing in the scene. */}
        {cup && yearOn && <YearPlane places={YEAR[frame]} banner={yearBanner(cup.year)} stageW={stage.w} />}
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

// The pier boat's anchor coming up before its lap: a small anchor on its line, rising under the hull and gone.
function PierAnchor({ size }: { size: number }) {
  return (
    <g transform={`translate(${12 * size} ${30 * size}) scale(${size * 0.55})`} aria-hidden="true">
      <g className="pier-anchor" fill="none" stroke="var(--harbor-anchor)" strokeWidth="1.6" strokeLinecap="round">
        <line x1="8" y1="-14" x2="8" y2="4" strokeDasharray="1.5 1.5" />
        <circle cx="8" cy="6" r="2" />
        <path d="M8 8 V19 M3 14 Q4 19 8 19 Q12 19 13 14 M5 11 H11" />
      </g>
    </g>
  );
}

