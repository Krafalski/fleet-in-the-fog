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
        <li><NoteFlag kind="moved" /> Was sure, then a later row put something else there. It stays steel blue until you cycle the flag off and back on.</li>
        <li><span className="notes-key__blank" aria-hidden="true" /> {FLAG_TAP === 'double' ? 'Double tap' : 'Tap'} once more to take the flag down</li>
      </ul>
      <p>A ● flag also puts its ship in the same spot of the row you're building, after a short pause, and of every new row after it, whenever that spot is empty. Take the flag down to stop it (ships already placed stay). Settings can turn this off.</p>
      <p>A ✕ also greys that ship out in the ship panel. You can grey one out (or back in) yourself too: press and hold its button.</p>
      <p>These are just your notes: the game never checks them, so use them however you like.</p>
      <button type="button" className="primary-btn primary-btn--small" onClick={onClose}>Got it</button>
    </Dialog>
  );
}
