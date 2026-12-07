// The key over the board: what the marks mean, and Notes (how to flag ships).
import { LegendKeys } from '../../game-pieces/LegendKeys';

export function Legend({ perSpot, onNotes }: { perSpot: boolean; onNotes: () => void }) {
  return (
    <div className="legend">
      <LegendKeys perSpot={perSpot} />
      <button type="button" className="legend__notes" onClick={onNotes}>Notes ⓘ</button>
    </div>
  );
}
