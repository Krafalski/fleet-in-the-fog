// Animal sightings: one creature per winning score, a grid for each game (the Bay's ladder, then the Open Sea's:
// rules/sightings.ts), each with how many were seen. Tap one to see its note; the note's space is always there, so
// the page doesn't jump. (A placeholder layout, Dec 22: the real design comes later.)
import { useState } from 'react';
import { Creature } from '../../art/Creature';
import type { Sighting } from './fleetTypes';
import { Description } from '../../game-pieces/Description';
import { useScrollTo } from '../../ui/useScrollTo';
import { cx } from '../../ui/cx';

// Commonest first (top left), the rarest (the whale, a win in 1) last. The Bay's six sit three to a row.
const HARBORS = [{ harbor: 'easy', label: 'Bay', cols: 3 }, { harbor: 'hard', label: 'Open Sea', cols: 4 }] as const;
const seen = (s: Sighting) => (s.got ? `Seen ${s.count}` : 'Not yet sighted');

// initial: the animal the screen was opened at; scrollHere: jump so this section's heading is at the top.
// today: the animals sighted today in each game: that count glows and the animal swims gently in place.
export function AnimalSightings({ sightings, today = {}, initial = null, scrollHere = false }:
  { sightings: Sighting[]; today?: { easy?: string; hard?: string }; initial?: string | null; scrollHere?: boolean }) {
  const [pickedId, setPickedId] = useState<string | null>(() => sightings.find((s) => s.kind === initial)?.id ?? null);
  const headRef = useScrollTo<HTMLElement>(scrollHere);
  const picked = sightings.find((s) => s.id === pickedId);
  const isToday = (s: Sighting) => today[s.harbor] === s.kind;
  return (
    <>
      <header ref={headRef} id="fleet-creatures" className="fleet__section-head">
        <h2>Animal sightings</h2>
        <Description>Every win brings an animal, based on your score: guesses plus hints. Tap one to see it.</Description>
      </header>
      {HARBORS.map(({ harbor, label, cols }) => (
        <section key={harbor} className="sightings-harbor" aria-label={`${label} sightings`}>
          <h3 className="sightings-harbor__title">{label}</h3>
          <div className={cx('sightings', `sightings--${cols}`, harbor === 'hard' && 'sightings--sea')} role="group">
            {sightings.filter((s) => s.harbor === harbor).reverse().map((s) => (
              <button
                key={s.id}
                type="button"
                className={cx('sighting', isToday(s) && 'is-today')}
                aria-pressed={s.id === pickedId}
                onClick={() => setPickedId(s.id === pickedId ? null : s.id)}
                aria-label={`${s.name}, ${s.how}, ${seen(s)}${isToday(s) ? ', sighted today' : ''}`}
              >
                <Creature kind={s.kind} harbor={s.harbor} look={s.got ? 'color' : 'locked'} size={1.6} />
                <span className="sighting__counts" aria-hidden="true">
                  <i className={cx('sighting__count', harbor === 'hard' && 'sighting__count--sea', isToday(s) && 'is-today')}>{s.count}</i>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {/* Always in place, so the page doesn't jump when you tap a creature. With nothing picked it holds
          the space with an invisible copy of the first creature's note. */}
      {(() => {
        const shown = picked ?? sightings[0];
        return (
          <div className={cx('creature-note', !picked && 'is-empty')} aria-live="polite" aria-hidden={picked ? undefined : true}>
            <Creature kind={shown.kind} harbor={shown.harbor} look={shown.got ? 'color' : 'locked'} size={1.2} />
            <div className="creature-note__text">
              <strong>{shown.name}</strong>
              <p>{shown.harbor === 'hard' ? 'Open Sea' : 'Bay'} · {shown.how}</p>
            </div>
            <span className="creature-note__count"><small>Seen</small><span className="sighting__counts">
              <i className={cx('sighting__count', shown.harbor === 'hard' && 'sighting__count--sea')}>{shown.count}</i></span></span>
            {/* Until one is picked, the held space says what it's for, so it doesn't look like something failed to load. */}
            {!picked && <span className="creature-note__hint">Tap a creature to see it here</span>}
          </div>
        );
      })()}
    </>
  );
}
