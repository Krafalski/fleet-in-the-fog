// Summary · Row 1 · Row 2 ... · Same opener · Our solutions, on one line that scrolls sideways and keeps the step
// showing in view, then Back and Next arrows at its end, so they stay in reach at the top of a long step. Left and
// right arrow keys move between steps; the step showing is marked for screen readers.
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
    <div className="training__stepline">
      <nav className="training__steps" aria-label="Review steps" onKeyDown={onKeyDown}>
        {steps.map((step, i) => (
          <button key={stepLabel(step)} ref={(el) => { buttons.current[i] = el; }} type="button"
            className={cx('training__step', i === at && 'is-at')} aria-current={i === at ? 'step' : undefined}
            onClick={() => onGo(i)}>
            {stepLabel(step)}
          </button>
        ))}
      </nav>
      <div className="training__arrows">
        <button type="button" className="outline-btn" disabled={at === 0} onClick={() => onGo(at - 1)}
          aria-label={at > 0 ? `Back to ${stepLabel(steps[at - 1])}` : 'Back'}><span aria-hidden="true">←</span></button>
        <button type="button" className="outline-btn" disabled={at === steps.length - 1} onClick={() => onGo(at + 1)}
          aria-label={at < steps.length - 1 ? `Next: ${stepLabel(steps[at + 1])}` : 'Next'}><span aria-hidden="true">→</span></button>
      </div>
    </div>
  );
}
