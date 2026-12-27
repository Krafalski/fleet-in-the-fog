// The helper you're comparing with: their character (its light blinks while it thinks) and a menu to pick another.
import { HelperArt } from '../../art/Helpers';
import { HELPERS } from '../../rules/review';
import type { Helper } from '../../rules/review';

type Props = { helper: Helper; onPick: (helper: Helper) => void; thinking?: boolean };

export function HelperPick({ helper, onPick, thinking = false }: Props) {
  return (
    <div className="helper-pick">
      <HelperArt helper={helper} size={40} thinking={thinking} />
      <label>
        <span className="visually-hidden">Compare with</span>
        <select value={helper} onChange={(e) => onPick(e.target.value as Helper)}>
          {HELPERS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </label>
    </div>
  );
}
