// Practice's two choices, where the daily games have their one-line description: the size (Bay, Open Sea) first,
// then how the marks show (Each ship, or Totals). Short labels keep both on one row on a phone,
// so the game head stays the same height as the daily games'.
import { PillGroup } from '../../ui/PillGroup';
import type { PracticeMode } from '../../model/ids';

type Props = { perSpot: boolean; size: PracticeMode; onPerSpot: (perSpot: boolean) => void; onSize: (size: PracticeMode) => void };

export function PracticeSwitches({ perSpot, size, onPerSpot, onSize }: Props) {
  return (
    <div className="practice-switches">
      <PillGroup<PracticeMode> label="Practice size" value={size} onChange={onSize}
        options={[
          { value: 'practice-easy', label: 'Bay' },
          { value: 'practice-hard', label: 'Open Sea' },
        ]} />
      <PillGroup label="Feedback" value={perSpot ? 'spots' : 'totals'} onChange={(v) => onPerSpot(v === 'spots')}
        options={[{ value: 'spots', label: 'Each ship' }, { value: 'totals', label: 'Totals' }]} />
    </div>
  );
}
