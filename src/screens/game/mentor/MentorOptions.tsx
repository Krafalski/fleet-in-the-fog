// What Mentor shows, behind the panel's Options button: a small panel that opens over the board's first rows with a
// switch for each thing and a way back to the defaults. It closes on a tap outside or Escape (ui/useClickAway).
import { useCallback, useState } from 'react';
import { Toggle } from '../../../ui/Toggle';
import { useClickAway } from '../../../ui/useClickAway';
import { MENTOR_DEFAULTS } from '../../../data/prefs';
import type { MentorPrefs } from '../../../model/settings';

type Shown = Exclude<keyof MentorPrefs, 'on'>;
// In screen order, with the little sample of each mark beside its words.
const CHOICES: { key: Shown; words: string; sample?: string }[] = [
  { key: 'fleetsLeft', words: 'Fleets left' },
  { key: 'known', words: 'Known spot', sample: 'is-known' },
  { key: 'sure', words: 'In the fleet', sample: 'is-sure' }, // also turns the greyed "goes elsewhere" mark on or off
  { key: 'out', words: 'Ruled out', sample: 'is-out' },
];

export function MentorOptions({ prefs, onChange }: { prefs: MentorPrefs; onChange: (next: MentorPrefs) => void }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const box = useClickAway<HTMLDivElement>(open, close);
  return (
    <div className="mentor-options" ref={box}>
      <button type="button" className="mentor-options__btn" aria-expanded={open} aria-label="Mentor options" onClick={() => setOpen(!open)}>Options</button>
      {open && (
        <div className="mentor-options__panel" role="group" aria-label="What Mentor shows">
          {CHOICES.map(({ key, words, sample }) => (
            <Toggle key={key} checked={prefs[key]} onChange={(on) => onChange({ ...prefs, [key]: on })}>
              {sample && <span className={`mentor-options__sample ${sample}`} aria-hidden="true"><span /></span>}
              {words}
            </Toggle>
          ))}
          <button type="button" className="link-btn" onClick={() => onChange({ ...MENTOR_DEFAULTS, on: prefs.on })}>Reset to defaults</button>
        </div>
      )}
    </div>
  );
}
