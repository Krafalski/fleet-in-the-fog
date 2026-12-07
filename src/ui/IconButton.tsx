// Buttons drawn with a line icon: the round icon buttons (the top bar), and a small icon inside a text button.
import type { ReactNode } from 'react';
import { cx } from './cx';

// A small icon to sit inside a text button (a .with-icon button).
export function ButtonIcon({ children }: { children: ReactNode }) {
  return (
    <svg className="with-icon__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

// A round icon button. motion: a small idle animation that says "you can tap me": bob = floats on a wave;
// beacon = a lighthouse glow. here: this is the page you're on (aria-current="page", which the CSS styles too).
export function IconButton({ label, onClick, children, motion, here = false }: { label: string; onClick: () => void; children: ReactNode; motion?: 'bob' | 'beacon'; here?: boolean }) {
  return (
    <button type="button" className={cx('icon-btn', motion && `icon-btn--${motion}`)} onClick={onClick} aria-label={label} aria-current={here ? 'page' : undefined}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
