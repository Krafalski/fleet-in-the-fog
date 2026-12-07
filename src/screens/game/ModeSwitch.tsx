// Bay · 4 / Open Sea · 5 / Practice, at the top of the game. Practice opens in the size played last.
import { PillGroup } from '../../ui/PillGroup';
import { MODES, MODE_LIST, isPractice } from '../../rules/game';
import type { DailyMode, Mode } from '../../model/ids';

type Choice = DailyMode | 'practice';

export function ModeSwitch({ mode, onMode, onPractice }: { mode: Mode; onMode: (mode: DailyMode) => void; onPractice: () => void }) {
  const options = [
    ...MODE_LIST.map((m) => ({ value: m as Choice, label: `${MODES[m].label} · ${MODES[m].slots}` })),
    { value: 'practice' as Choice, label: 'Practice' },
  ];
  return (
    <PillGroup label="Difficulty" variant="segmented" options={options} value={isPractice(mode) ? 'practice' : mode as DailyMode}
      onChange={(v) => (v === 'practice' ? onPractice() : onMode(v))} />
  );
}
