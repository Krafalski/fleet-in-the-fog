// An on/off switch: a real checkbox (announced as a switch) with a little sliding knob drawn beside its words.
import type { ReactNode } from 'react';
import { cx } from './cx';

type Props = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode; className?: string };

export function Toggle({ checked, onChange, children, className }: Props) {
  return (
    <label className={cx('toggle', className)}>
      <input type="checkbox" role="switch" checked={checked} onChange={() => onChange(!checked)} />
      <span className="toggle__switch" aria-hidden="true" />
      {children}
    </label>
  );
}
