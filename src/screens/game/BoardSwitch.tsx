// Morning / Noon: which of the day's two boards to play, under the Bay / Open Sea switch (the noon boards are on:
// NOON_BOARDS, docs/TWO-BOARDS-PLAN.md). A noon board lasts 24 hours, noon to noon (rules/game.ts: currentNoonDay):
// from today's game before noon, Noon fleet opens yesterday's noon board, which is still the current one.
import { PillGroup } from '../../ui/PillGroup';

type Props = { noon: boolean; onNoon: (noon: boolean) => void };

export function BoardSwitch({ noon, onNoon }: Props) {
  return (
    <div className="board-switch">
      <PillGroup label="Board" variant="segmented" value={noon ? 'noon' : 'midnight'} onChange={(v) => onNoon(v === 'noon')}
        options={[
          { value: 'midnight', label: 'Morning fleet' },
          { value: 'noon', label: 'Noon fleet' },
        ]} />
    </div>
  );
}
