// Summary · Row 1 · Row 2 ... · Same opener · Our solutions, on one line that scrolls sideways and keeps the step
// showing in view. Left and right arrow keys move between steps; the step showing is marked for screen readers.
import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { stepLabel } from '../../rules/review';
import type { ReviewStep } from '../../rules/review';
import { cx } from '../../ui/cx';

type Props = { steps: ReviewStep[]; at: number; onGo: (at: number) => void };

export function StepBar({ steps, at, onGo }: Props) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { buttons.current[at]?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [at]);
  function onKeyDown(e: KeyboardEvent) {
    const next = e.key === 'ArrowRight' ? at + 1 : e.key === 'ArrowLeft' ? at - 1 : null;
    if (next === null || next < 0 || next >= steps.length) return;
    e.preventDefault();
    onGo(next);
    buttons.current[next]?.focus();
  }
  return (
    <nav className="training__steps" aria-label="Review steps" onKeyDown={onKeyDown}>
      {steps.map((step, i) => (
        <button key={stepLabel(step)} ref={(el) => { buttons.current[i] = el; }} type="button"
          className={cx('training__step', i === at && 'is-at')} aria-current={i === at ? 'step' : undefined}
          onClick={() => onGo(i)}>
          {stepLabel(step)}
        </button>
      ))}
    </nav>
  );
}
