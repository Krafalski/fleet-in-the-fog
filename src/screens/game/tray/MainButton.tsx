// The game's main button, at the bottom of the tray, right under the ships: Log guess while playing;
// in Practice, Keep trying / New game once it's over. During the end banner it holds its place, hidden.
import { BellIcon, CheckIcon } from '../../../art/icons';
import { shownLook } from '../../../data/look';
import { usePrefs } from '../../../data/usePrefs';
import { cx } from '../../../ui/cx';

type Props =
  | { kind: 'holding' }
  | { kind: 'log'; canLog: boolean; repeat: boolean; onLog: () => void }
  | { kind: 'keep-trying'; onKeepTrying: () => void }
  | { kind: 'new-game'; solvedIn: number | null; onNewGame: () => void };

// In the Poster look, Log guess is "Ring it in", with a bell.
export function MainButton(props: Props) {
  const cls = 'primary-btn main-btn';
  const poster = shownLook(usePrefs().look) === 'poster';
  const logWords = poster ? 'Ring it in' : 'Log guess';
  switch (props.kind) {
    case 'holding':
      return <button type="button" className={cx(cls, 'is-holding')} inert>{logWords}</button>;
    case 'keep-trying':
      return <button type="button" className={cls} onClick={props.onKeepTrying}>Keep trying · 10 more rows</button>;
    case 'new-game':
      return (
        <button type="button" className={cls} onClick={props.onNewGame}>
          {props.solvedIn !== null
            ? <span className="main-btn__two"><span>Solved in {props.solvedIn}!</span>{" "}<span>New game</span></span>
            : 'New game'}
        </button>
      );
    case 'log':
      return (
        <button type="button" className={cx(cls, props.repeat && 'is-repeat')} onClick={props.onLog} disabled={!props.canLog}>
          {!props.repeat && (poster ? <BellIcon /> : <CheckIcon />)}
          <span>{props.repeat ? 'Already played' : logWords}</span>
        </button>
      );
  }
}
