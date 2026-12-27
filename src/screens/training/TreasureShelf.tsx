// The treasure chest (docs/TRAINING-PLAN.md; docs/mockups/training-treasures.html): in Training's top bar, a chest and
// how many treasures it holds; tap it for the shelf, every treasure with its count, the ones not found yet faded.
// The counts come from data/chest.ts.
import { useState } from 'react';
import { ChestDrawing, TreasureDrawing } from '../../art/Treasures';
import { TREASURES, type Treasure } from '../../rules/treasures';

export function TreasureChest({ counts }: { counts: Record<Treasure, number> }) {
  const [open, setOpen] = useState(false);
  const total = TREASURES.reduce((sum, t) => sum + counts[t.kind], 0);
  return (
    <div className="chest-pick">
      <button type="button" className="outline-btn chest-pick__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChestDrawing /> <span className="visually-hidden">Treasure chest:</span> {total}
      </button>
      {open && (
        <section className="training-card chest-shelf" aria-label="Your treasure chest">
          <h2>Your treasure chest</h2>
          <ul className="chest-shelf__row">
            {TREASURES.map((t) => (
              <li key={t.kind} className={counts[t.kind] ? undefined : 'is-unfound'}>
                <TreasureDrawing kind={t.kind} size={44} />
                <b>{counts[t.kind] ? `×${counts[t.kind]}` : '—'}</b>
                <span>{t.name}</span>
              </li>
            ))}
          </ul>
          <p className="training-card__line">Review an Open Sea game to find more. Beat Knuth for a pearl.</p>
        </section>
      )}
    </div>
  );
}
