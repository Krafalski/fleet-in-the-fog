// The tray, in screen order: the tools, then the ships (or, after a Practice game, where to go next),
// then the main button right under them. Phones: pinned to the bottom of the screen. Desktop: beside the board.
import type { ReactNode } from 'react';

export function Tray({ tools, middle, mainButton }: { tools: ReactNode; middle: ReactNode; mainButton: ReactNode }) {
  return <div className="tray">{tools}{middle}{mainButton}</div>;
}
