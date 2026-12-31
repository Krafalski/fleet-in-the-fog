// The Poster look's visiting boat: one boat of the streak fleet, in one of its four looks, sails the sunset each day.
// It works through every boat in every look in a shuffled order before any comes back, so over time players meet the
// whole fleet without reading about it. The same for everyone on the same day.
import { BADGES } from './badges';
import { seededRandom } from './game';
import type { BadgeKind } from '../model/ids';
import type { StepLook } from '../model/fleet';

export type Visitor = { kind: BadgeKind; look: StepLook };
const LOOKS: StepLook[] = ['color', 'sea', 'gold', 'jewel'];

// Every boat in every look, shuffled once with a fixed seed (Fisher–Yates), so the order never changes.
export const VISITORS: Visitor[] = (() => {
  const all: Visitor[] = BADGES.flatMap((b) => LOOKS.map((look) => ({ kind: b.kind as BadgeKind, look })));
  const random = seededRandom(1798);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
})();

// The day's visitor: the next one in the shuffled order for each new day ("2026-12-30" style keys).
export function posterVisitor(dateKey: string): Visitor {
  const day = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  return VISITORS[((day % VISITORS.length) + VISITORS.length) % VISITORS.length];
}
