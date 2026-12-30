// The treasure chest: what each reviewed game found, kept in this browser (docs/TRAINING-PLAN.md, "Where they live").
// Saved per game, so opening a review again never counts its treasures twice.
import { STORE } from './storeName';
import { checkSaved } from '../model/validate';
import { TREASURES, type Treasure } from '../rules/treasures';

const KEY = `${STORE}:chest`;
export type Chest = Record<string, Treasure[]>; // GameKey ("2026-12-27:hard") → what that game found

export function loadChest(): Chest {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return checkSaved(KEY, saved).length === 0 ? (saved as Chest) : {};
  } catch {
    return {};
  }
}

// Keeps a game's treasures the first time it's reviewed. Returns the chest as it is now.
export function keepTreasures(gameKey: string, found: Treasure[]): Chest {
  const chest = loadChest();
  if (chest[gameKey]) return chest;
  const next = { ...chest, [gameKey]: found };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable: the chest just won't keep it */ }
  return next;
}

// The games that found a treasure, newest first ("2026-12-28:hard-noon", ...).
export const gamesWith = (chest: Chest, kind: Treasure): string[] =>
  Object.keys(chest).filter((game) => chest[game].includes(kind)).sort().reverse();

export function chestCounts(chest: Chest): Record<Treasure, number> {
  const counts = Object.fromEntries(TREASURES.map((t) => [t.kind, 0])) as Record<Treasure, number>;
  for (const found of Object.values(chest)) for (const t of found) counts[t]++;
  return counts;
}
