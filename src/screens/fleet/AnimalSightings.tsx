// Animal sightings: one creature per winning score, with how many were seen in the Bay and on the Open Sea.
// Tap one to see its note; the note's space is always there, so the page doesn't jump.
import { useState } from 'react';
import { Creature } from '../../art/Creature';
import type { Sighting } from './fleetTypes';
import type { CreatureKind } from '../../model/ids';
import { Description } from '../../game-pieces/Description';
import { useScrollTo } from '../../ui/useScrollTo';
import { cx } from '../../ui/cx';

const seen = (s: Sighting) => (s.got ? `Seen ${s.easy} in the Bay, ${s.hard} on the Open Sea` : 'Not yet sighted');

// initial: the animal the screen was opened at; scrollHere: jump so this section's heading is at the top.
// today: the animals sighted today in each game: that count glows (one glow for the Bay, one for the Open Sea)
// and the animal swims gently in place.
export function AnimalSightings({ sightings, today = {}, initial = null, scrollHere = false }:
  { sightings: Sighting[]; today?: { easy?: string; hard?: string }; initial?: string | null; scrollHere?: boolean }) {
  const [pickedKind, setPickedKind] = useState<string | null>(initial);
  const headRef = useScrollTo<HTMLElement>(scrollHere);
  const pickedCreature = sightings.find((s) => s.kind === pickedKind);
  return (
    <>
      <header ref={headRef} id="fleet-creatures" className="fleet__section-head">
        <h2>Animal sightings</h2>
        <Description>Every win brings an animal, based on your score: guesses plus hints. Tap one to see it.</Description>
        <div className="fleet__key" aria-label="Counts: left is Bay, right is Open Sea">
          <span><i className="fleet__key-dot" />Bay</span>
          <span><i className="fleet__key-dot fleet__key-dot--sea" />Open Sea</span>
        </div>
      </header>
      {/* TEMPORARY (Dec 18, for Karo to review the animal moves): with nothing picked every animal plays its move;
          tap one to see just that one. Remove "is-preview-all" and the TEMPORARY block in parts.css once reviewed. */}
      <div className={cx('sightings', !pickedKind && 'is-preview-all')} role="group" aria-label="Sightings">
        {sightings.map((s) => (
          <button
            key={s.kind}
            type="button"
            className={cx('sighting', (today.easy === s.kind || today.hard === s.kind) && 'is-today')}
            aria-pressed={s.kind === pickedKind}
            onClick={() => setPickedKind(s.kind === pickedKind ? null : s.kind)}
            aria-label={`${s.name}, ${s.how}, ${seen(s)}${today.easy === s.kind || today.hard === s.kind ? ', sighted today' : ''}`}
          >
            <Creature kind={s.kind as CreatureKind} look={s.got ? 'color' : 'locked'} size={1.3} />
            <span className="sighting__counts" aria-hidden="true"><i className={cx('sighting__count', today.easy === s.kind && 'is-today')}>{s.easy}</i><i className={cx('sighting__count sighting__count--sea', today.hard === s.kind && 'is-today')}>{s.hard}</i></span>
          </button>
        ))}
      </div>
      {/* Always in place, so the page doesn't jump when you tap a creature. With nothing picked it holds
          the space with an invisible copy of the first creature's note. */}
      {(() => {
        const shown = pickedCreature ?? sightings[0];
        return (
          <div
            className={cx('creature-note', !pickedCreature && 'is-empty')}
            aria-live="polite"
            aria-hidden={pickedCreature ? undefined : true}
          >
            <Creature kind={shown.kind as CreatureKind} look={shown.got ? 'color' : 'locked'} size={1.2} />
            <div className="creature-note__text">
              <strong>{shown.name}</strong>
              <p>{shown.how}</p>
            </div>
            <span className="creature-note__count"><small>Bay</small><span className="sighting__counts"><i className="sighting__count">{shown.easy}</i></span></span>
            <span className="creature-note__count"><small>Open Sea</small><span className="sighting__counts"><i className="sighting__count sighting__count--sea">{shown.hard}</i></span></span>
            {/* Until one is picked, the held space says what it's for, so it doesn't look like something failed to load. */}
            {!pickedCreature && <span className="creature-note__hint">Tap a creature to see it here</span>}
          </div>
        );
      })()}
    </>
  );
}
