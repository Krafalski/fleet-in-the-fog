// The albatross (or lobster) a guess brought, sitting by the score until the next guess (Karo, Dec 23: the animal
// says enough on its own). Tap it for a small helper note saying what it is; tap again to close it. Screen readers
// hear the note when the animal arrives.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../../ui/cx';

// arriving: still on its way in (AlbatrossFlight); it appears here when it lands.
export function FogAnimal({ art, note, label, arriving }: { art: ReactNode; note: ReactNode; label: string; arriving: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fog-animal">
      <button type="button" className={cx('fog-animal__btn', arriving ? 'is-waiting' : 'is-here')}
        aria-expanded={open} aria-label={`${label}: what's this?`} onClick={() => setOpen((o) => !o)}>
        {art}
      </button>
      {open && <div className="fog-animal__note">{note}</div>}
      <p className="visually-hidden" role="status">{arriving ? '' : note}</p>
    </div>
  );
}
