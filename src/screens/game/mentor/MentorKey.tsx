// "What the marks mean" on the Mentor panel (docs/MENTOR-PLAN.md, phase 2b): each mark drawn with a real board slot
// and one plain line, so a first-time player can read the board. Opens like Options, over row 1.
import { useCallback, useState } from 'react';
import { Boat } from '../../../art/Boat';
import type { ShipKind } from '../../../model/ids';
import { useClickAway } from '../../../ui/useClickAway';

const slot = (mark: string, kind: ShipKind, count?: string) => (
  <span className={`mentor-key__slot${mark ? ` is-${mark}` : ''}`} aria-hidden="true">
    <Boat kind={kind} size={0.6} />
    {count && <span className="mentor-key__count">{count}</span>}
  </span>
);

const MARKS: { art: ReturnType<typeof slot>; name: string; line: string }[] = [
  { art: slot('known', 'fisher'), name: 'Gold', line: 'this ship is known to be in this spot.' },
  { art: slot('sure', 'junk'), name: 'Dashed ring', line: 'this ship is in the fleet, and it could be in this spot.' },
  { art: slot('elsewhere', 'mailboat'), name: 'Dashed ring, greyed', line: "this ship is in the fleet, but not in this spot. It goes somewhere else." },
  { art: slot('out', 'yacht'), name: 'Slash', line: 'not in the fleet, or every one of this kind is already found in other spots.' },
  { art: slot('sure', 'tug', '2'), name: 'Number', line: "how many of this ship the fleet has. A ? means that isn't known yet." },
  { art: slot('', 'schooner'), name: 'No mark', line: 'nothing is known about this ship yet.' },
];

export function MentorKey() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const box = useClickAway<HTMLDivElement>(open, close);
  return (
    <div className="mentor-options mentor-key" ref={box}>
      <button type="button" className="mentor-options__btn" aria-expanded={open} aria-label="What the marks mean" onClick={() => setOpen(!open)}>Marks</button>
      {open && (
        <div className="mentor-options__panel mentor-key__panel">
          <ul className="mentor-key__list">
            {MARKS.map((m) => <li key={m.name}>{m.art}<span><b>{m.name}:</b> {m.line}</span></li>)}
          </ul>
          <p className="mentor-key__note">As you play each row, you may learn more about earlier rows, so their marks can change.</p>
        </div>
      )}
    </div>
  );
}
