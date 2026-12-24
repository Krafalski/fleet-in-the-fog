// Bay · 4 / Open Sea · 5 / Practice, at the top of the game, each with its icon (art/icons.tsx: GameIcon); the chosen one
// in its game's colors (the Bay light, the Open Sea dark, Practice like the Bay with a dashed edge: it doesn't count).
// Practice opens in the size played last.
import { PillGroup } from '../../ui/PillGroup';
import { GameIcon } from '../../art/icons';
import { MODES, MODE_LIST, baseOf, isPractice } from '../../rules/game';
import type { BaseMode, DailyMode, Mode } from '../../model/ids';

type Choice = BaseMode | 'practice';

// onMode gets the game (the Bay or the Open Sea); the game screen keeps whichever board (midnight or noon) is on.
export function ModeSwitch({ mode, onMode, onPractice }: { mode: Mode; onMode: (mode: BaseMode) => void; onPractice: () => void }) {
  const options = [
    ...MODE_LIST.map((m) => ({ value: m as Choice, className: `game-tab game-tab--${m}`,
      label: <><GameIcon game={m} />{MODES[m].label} · {MODES[m].slots}</> })),
    { value: 'practice' as Choice, className: 'game-tab game-tab--practice', label: <><GameIcon game="practice" />Practice</> },
  ];
  return (
    <PillGroup label="Difficulty" variant="segmented" options={options} value={isPractice(mode) ? 'practice' : baseOf(mode as DailyMode)}
      onChange={(v) => (v === 'practice' ? onPractice() : onMode(v))} />
  );
}
