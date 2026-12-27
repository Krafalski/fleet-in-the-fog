// The albatross (or lobster) a guess brought, sitting by the score until the next guess. Only its picture: the line
// saying what it is sits under the fog card (FogAnimalLine), where it's easy to read, and screen readers hear it there.
import type { ReactNode } from 'react';
import { cx } from '../../../ui/cx';

// arriving: still on its way in (AlbatrossFlight, or the lobster's climb); it appears here when it lands.
export function FogAnimal({ art, arriving }: { art: ReactNode; arriving: boolean }) {
  return (
    <div className="fog-animal" aria-hidden="true">
      <span className={cx('fog-animal__art', arriving ? 'is-waiting' : 'is-here')}>{art}</span>
    </div>
  );
}

// The line under the fog card: what the animal is and why it came. Kept in place (empty) while it's on its way, so
// the board only moves once.
export function FogAnimalLine({ note, arriving }: { note: ReactNode; arriving: boolean }) {
  return <p className={cx('fog-animal__line', arriving && 'is-waiting')} role="status">{arriving ? '' : note}</p>;
}
