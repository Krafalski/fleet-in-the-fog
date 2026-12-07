// Where to go next, always in the same order: one first choice, then the Harbor log and Your fleet.
// The results panel starts with Practice; the tray (after a Practice game) starts with Today's Bay.
import type { ReactNode } from 'react';
import { ButtonIcon } from '../ui/IconButton';
import { BookShape, LighthouseShape } from '../art/icons';
import { cx } from '../ui/cx';

type Props = {
  first: { label: string; icon: ReactNode; onClick: () => void };
  onOpenLog: () => void;
  onOpenFleet: () => void;
  variant: 'tray' | 'panel';
};

export function KeepPlaying({ first, onOpenLog, onOpenFleet, variant }: Props) {
  const cls = variant === 'tray' ? 'keep-playing__btn' : 'keep-playing__btn outline-btn with-icon';
  return (
    <div className={cx('keep-playing', `keep-playing--${variant}`)} role="group" aria-label="Keep playing">
      <button type="button" className={cls} onClick={first.onClick}><ButtonIcon>{first.icon}</ButtonIcon>{first.label}</button>
      <button type="button" className={cls} onClick={onOpenLog}><ButtonIcon><BookShape /></ButtonIcon>Harbor log</button>
      <button type="button" className={cls} onClick={onOpenFleet}><ButtonIcon><LighthouseShape /></ButtonIcon>Your fleet</button>
    </div>
  );
}
