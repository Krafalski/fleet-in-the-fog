// The practice chest: every practice animal found so far, kept in this browser. Practice counts nothing else, so this
// is its own little collection: each animal once, with the score and day of the win that first brought it. An
// animal in the Bay's practice and the same kind in the Open Sea's are two finds (they're drawn differently).
import { STORE } from './storeName';
import { checkSaved } from '../model/validate';
import type { BaseMode, CreatureKind } from '../model/ids';

const KEY = `${STORE}:practiceAnimals`;
export type PracticeFind = { score: number; on: string };
export type PracticeChest = Record<string, PracticeFind>; // "hard:sailfish" → the first win that brought it

export const findKey = (harbor: BaseMode, kind: CreatureKind) => `${harbor}:${kind}`;

export function loadPracticeChest(): PracticeChest {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return checkSaved(KEY, saved).length === 0 ? (saved as PracticeChest) : {};
  } catch {
    return {};
  }
}

// Keeps a practice win's animal the first time it's found; later wins with the same animal change nothing.
export function keepPracticeFind(harbor: BaseMode, kind: CreatureKind, score: number, on: string): void {
  const chest = loadPracticeChest();
  const key = findKey(harbor, kind);
  if (chest[key]) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...chest, [key]: { score, on } })); } catch { /* storage unavailable: not kept */ }
}
