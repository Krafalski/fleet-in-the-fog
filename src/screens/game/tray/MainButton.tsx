// The game's main button, at the bottom of the tray, right under the ships: Log guess while playing;
// in Practice, Keep trying / New game once it's over. During the end banner it holds its place, hidden.
import { CheckIcon } from '../../../art/icons';
import { cx } from '../../../ui/cx';

type Props =
  | { kind: 'holding' }
  | { kind: 'log'; canLog: boolean; repeat: boolean; onLog: () => void }
  | { kind: 'keep-trying'; onKeepTrying: () => void }
  | { kind: 'new-game'; solvedIn: number | null; onNewGame: () => void };

export function MainButton(props: Props) {
  const cls = 'primary-btn main-btn';
  switch (props.kind) {
    case 'holding':
      return <button type="button" className={cx(cls, 'is-holding')} inert>Log guess</button>;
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
          {!props.repeat && <CheckIcon />}
          <span>{props.repeat ? 'Already played' : 'Log guess'}</span>
        </button>
      );
  }
}
