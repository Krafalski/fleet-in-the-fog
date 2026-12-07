// Notes: how to flag ships on finished rows. Opened from the key's "Notes ⓘ".
import { Dialog } from '../../../ui/Dialog';
import { NoteFlag } from '../../../art/NoteFlag';
import { FLAG_TAP } from '../../../dev/flags';

export function NotesDialog({ onClose }: { onClose: () => void }) {
  const tap = FLAG_TAP === 'double' ? 'double tap' : 'tap';
  return (
    <Dialog label="Notes" onClose={onClose} variant="notes">
      <h2>Notes</h2>
      <p>Keep track of what you've worked out: {tap} any ship in a finished row to raise a flag, and again to change it.</p>
      <ul className="notes-key">
        <li><NoteFlag kind="exact" /> Sure it's right, right here</li>
        <li><NoteFlag kind="near" /> In the fleet, but somewhere else</li>
        <li><NoteFlag kind="no" /> Not in the fleet</li>
        <li><span className="notes-key__blank" aria-hidden="true" /> {FLAG_TAP === 'double' ? 'Double tap' : 'Tap'} once more to take the flag down</li>
      </ul>
      <p>A ✕ also greys that ship out in the ship panel. You can grey one out (or back in) yourself too: press and hold its button.</p>
      <p>These are just your notes: the game never checks them, so use them however you like.</p>
      <button type="button" className="primary-btn primary-btn--small" onClick={onClose}>Got it</button>
    </Dialog>
  );
}
