// A how-it-works line: shown for a player's first few wins, then it steps out of sight to keep the screens calm
// (or as the player chose under Settings, Descriptions). It always keeps its space, so nothing moves, and when it's
// out of sight it's out of reach for screen readers too (aria-hidden), not just invisible.
//   <Description className="mode-line">Bay (easy): …</Description>
// show: force it on (the share key, once Copy result has been pressed).
import type { ReactNode } from 'react';
import { descriptionsShown } from '../data/tips';
import { usePrefs } from '../data/usePrefs';
import { cx } from '../ui/cx';

type Props = { className?: string; show?: boolean; children: ReactNode };

export function Description({ className, show = false, children }: Props) {
  const shown = show || descriptionsShown(usePrefs());
  return <p className={cx(className, !shown && 'is-quiet')} aria-hidden={shown ? undefined : true}>{children}</p>;
}
