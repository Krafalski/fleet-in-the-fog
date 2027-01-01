// The tray, in screen order: the tools, then the ships (or, after a Practice game, where to go next),
// then the main button right under them, and Mentor's button in Practice. Phones: pinned to the bottom of the screen.
// Desktop: beside the board.
import type { ReactNode } from 'react';

export function Tray({ tools, middle, mainButton, extra = null }: { tools: ReactNode; middle: ReactNode; mainButton: ReactNode; extra?: ReactNode }) {
  return <div className="tray">{tools}{middle}{mainButton}{extra}</div>;
}
