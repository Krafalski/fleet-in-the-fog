// Midnight / Noon: which of the day's two boards to play, under the Bay / Open Sea switch (the noon boards are on:
// NOON_BOARDS, docs/TWO-BOARDS-PLAN.md). Today's noon board waits until noon.
import { PillGroup } from '../../ui/PillGroup';
import { noonOpen } from '../../rules/game';

type Props = { noon: boolean; dateKey: string; onNoon: (noon: boolean) => void };

export function BoardSwitch({ noon, dateKey, onNoon }: Props) {
  const open = noonOpen(dateKey);
  return (
    <div className="board-switch">
      <PillGroup label="Board" variant="segmented" value={noon ? 'noon' : 'midnight'} onChange={(v) => onNoon(v === 'noon')}
        options={[
          { value: 'midnight', label: 'Morning fleet' },
          { value: 'noon', label: open ? 'Noon fleet' : 'Noon fleet · at 12', disabled: !open },
        ]} />
    </div>
  );
}
