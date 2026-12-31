// The treasure chest (docs/TRAINING-PLAN.md; docs/mockups/chest-why.html): in Training's top bar, a chest and how many
// treasures it holds; tap it for the shelf, every treasure with its count, the ones not found yet faded. Each one on
// the shelf can be picked: the box under the shelf says what it's for and which games found it, or, before any, how
// to find one. The chest opens on the first treasure found. Its contents come from data/chest.ts.
import { useCallback, useState } from 'react';
import { useClickAway } from '../../ui/useClickAway';
import { ChestDrawing, TreasureDrawing } from '../../art/Treasures';
import { TREASURES, type Treasure } from '../../rules/treasures';
import { chestCounts, gamesWith, type Chest } from '../../data/chest';
import { formatDate } from '../../rules/dates';
import { cx } from '../../ui/cx';

const SHOWN = 5; // games named before "and N more"

// "Dec 28 noon": a game's day, and noon for the noon fleet.
const gameName = (game: string) => `${formatDate(game.split(':')[0], false)}${game.endsWith('-noon') ? ' noon' : ''}`;
function foundIn(games: string[]) {
  const named = games.slice(0, SHOWN).map(gameName).join(', ');
  return `Found in: ${named}${games.length > SHOWN ? `, and ${games.length - SHOWN} more` : ''}.`;
}

export function TreasureChest({ chest }: { chest: Chest }) {
  const counts = chestCounts(chest);
  const [open, setOpen] = useState(false);
  const closeChest = useCallback(() => setOpen(false), []);
  const box = useClickAway<HTMLDivElement>(open, closeChest);
  const [picked, setPicked] = useState<Treasure>(() => TREASURES.find((t) => counts[t.kind])?.kind ?? TREASURES[0].kind);
  const total = TREASURES.reduce((sum, t) => sum + counts[t.kind], 0);
  const shown = TREASURES.find((t) => t.kind === picked)!;
  return (
    <div className="chest-pick" ref={box}>
      <button type="button" className="outline-btn chest-pick__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChestDrawing /> <span className="visually-hidden">Treasure chest:</span> {total}
      </button>
      {open && (
        <section className="training-card chest-shelf" aria-label="Your treasure chest">
          <h2>Your treasure chest</h2>
          <ul className="chest-shelf__row">
            {TREASURES.map((t) => (
              <li key={t.kind} className={counts[t.kind] ? undefined : 'is-unfound'}>
                <button type="button" className={cx('chest-shelf__pick', t.kind === picked && 'is-picked')} aria-pressed={t.kind === picked}
                  onClick={() => setPicked(t.kind)}>
                  <TreasureDrawing kind={t.kind} size={44} />
                  <b>{counts[t.kind] ? `×${counts[t.kind]}` : '—'}</b>
                  <span>{t.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="chest-shelf__why" aria-live="polite">
            <p><b>{shown.name}: {shown.badge.toLowerCase()}.</b> {counts[shown.kind] ? shown.why : shown.how}</p>
            <p className="chest-shelf__games">{counts[shown.kind] ? foundIn(gamesWith(chest, shown.kind)) : 'Not found yet.'}</p>
          </div>
        </section>
      )}
    </div>
  );
}
