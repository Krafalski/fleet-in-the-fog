// The tray's tools, in screen order: Options, Lookout, Spyglass (and Reveal, once a Practice game is lost).
// During the end banner they hold their place, hidden and out of reach (inert), so nothing below them moves.
import { BinocularsIcon, DotsIcon, SpyglassLineIcon } from '../../../art/icons';
import { SPYGLASS_COST } from '../../../rules/game';
import type { SpyglassCheck } from '../../../model/views';
import { cx } from '../../../ui/cx';

type Props = {
  holding: boolean;            // the end banner is showing
  playing: boolean;            // Lookout and Spyglass only while the game is on
  hintsLeft: boolean;          // false once there's nothing left to rule out
  spy: SpyglassCheck | null;
  canReveal: boolean;          // a lost Practice game, fleet not shown yet
  onOptions: () => void;
  onLookout: () => void;
  onSpyglass: () => void;
  onReveal: () => void;
};

export function TrayTools({ holding, playing, hintsLeft, spy, canReveal, onOptions, onLookout, onSpyglass, onReveal }: Props) {
  return (
    <div className={cx('tray__tools', holding && 'is-holding')} inert={holding}>
      <button type="button" className="tray-tool" onClick={onOptions} aria-label="Game options"><DotsIcon /></button>
      {playing && (
        <button type="button" className="tray-tool" onClick={onLookout} disabled={!hintsLeft} aria-label={hintsLeft ? 'Lookout, adds 1 to your score' : 'Lookout: nothing left to rule out'}>
          <BinocularsIcon /><small>{hintsLeft ? '+1' : '0 left'}</small>
        </button>
      )}
      {playing && spy?.allowed && (
        <button type="button" className={cx('tray-tool', spy.golden && 'is-golden')} onClick={onSpyglass} disabled={!spy.available}
          aria-label={`Spyglass, ${spy.golden ? `golden, free, ${spy.goldenLeft} left` : `adds ${SPYGLASS_COST} to your score`}${spy.available ? '' : ', needs a ship in the right spot first'}`}>
          <SpyglassLineIcon /><small>{spy.golden ? 'free' : `+${SPYGLASS_COST}`}</small>
          {spy.golden && <span className="tray-tool__count" aria-hidden="true">{spy.goldenLeft}</span>}
        </button>
      )}
      {canReveal && <button type="button" className="tray-tool tray-tool--text" onClick={onReveal}>Reveal</button>}
    </div>
  );
}
