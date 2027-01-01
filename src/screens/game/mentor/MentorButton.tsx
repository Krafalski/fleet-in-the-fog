// Mentor's on/off button (docs/MENTOR-PLAN.md), in the tray in Practice with totals. The tray places it (tray.css):
// beside the tools on a phone, and on its own line under Log guess in the side tray, so the tools row is the same in
// every mode.
import { HelperArt } from '../../../art/Helpers';
import { cx } from '../../../ui/cx';

export function MentorButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={cx('tray-tool', 'tray__mentor', on && 'is-on')} onClick={onToggle} aria-pressed={on} aria-label="Mentor">
      <HelperArt helper="knuth" size={22} />
      <small>Mentor</small>
      <small className="tray__mentor-state" aria-hidden="true">{on ? 'On' : 'Off'}</small>
    </button>
  );
}
