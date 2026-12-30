// Two small slots at the end of a finished row: the Lookouts and spyglasses used while it was built, drawn with the
// tray's own icons, with a count when more than one of a kind. Tapping them shows a short note ("You used 3
// spyglasses on this row."), which screen readers hear as the button's name. Empty slots keep the column the same
// width on every row.
import { useState } from 'react';
import { BinocularsIcon, SpyglassLineIcon } from '../art/icons';
import { anyHints, hintNote, type HintCount } from '../rules/hintCount';
import { cx } from '../ui/cx';

export function HintSlots({ count }: { count: HintCount }) {
  const [open, setOpen] = useState(false);
  const used = [
    count.lookouts ? { key: 'lookout', icon: <BinocularsIcon />, n: count.lookouts } : null,
    count.spyglasses ? { key: 'spyglass', icon: <SpyglassLineIcon />, n: count.spyglasses } : null,
  ].filter((u) => u !== null);
  const slots = [0, 1].map((i) => used[i] ?? null);
  const drawn = slots.map((u, i) => (
    <span key={u?.key ?? i} className={cx('hint-slots__slot', u && 'is-used')}>
      {u?.icon}{u && u.n > 1 && <b>{u.n}</b>}
    </span>
  ));
  if (!anyHints(count)) return <span className="hint-slots" aria-hidden="true">{drawn}</span>;
  const note = hintNote(count);
  return (
    <span className="hint-slots">
      <button type="button" className="hint-slots__btn" aria-label={note} aria-expanded={open}
        onClick={() => setOpen(!open)} onBlur={() => setOpen(false)} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
        {drawn}
      </button>
      {open && <span className="hint-slots__note" aria-hidden="true">{note}</span>}
    </span>
  );
}
