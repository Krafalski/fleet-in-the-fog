// A row of on/off choices where exactly one is on: Bay / Open Sea / Practice, Each ship / Totals,
// All / Unsolved, Light / Dark / Auto … Each is a button that says whether it's on (aria-pressed).
//   <PillGroup label="Feedback" value={v} onChange={setV} options={[{ value: 'spots', label: 'Each ship' }, …]} />
// variant names the look (pill-group--segmented for the big mode switch).
import type { ReactNode } from 'react';
import { cx } from './cx';

export type PillOption<T extends string> = { value: T; label: ReactNode; disabled?: boolean; className?: string };

type Props<T extends string> = {
  label: string;
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: string;
  unavailable?: boolean; // every pill says it's unavailable (aria-disabled), but still takes taps
};

export function PillGroup<T extends string>({ label, options, value, onChange, variant, unavailable }: Props<T>) {
  return (
    <div className={cx('pill-group', variant && `pill-group--${variant}`)} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className={o.className} aria-pressed={o.value === value} aria-disabled={unavailable || undefined} disabled={o.disabled} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
