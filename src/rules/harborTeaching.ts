// Teaching "tap anything" (the live demo: docs/mockups/harbor-tap-ring-demo.html). On a player's
// first days with the harbor, a quiet "Tap anything in the harbor" pill until their first tap, and a soft pulsing ring
// around one thing at a time (the day's animal, then the pier boat, then the fleet, then the diver), gone for good once that thing is
// tapped. After a few days it all stops, tapped or not, so it never nags.
import { addDays } from './dates';
import type { NoteKey } from './harborNotes';
import type { HarborTips } from '../model/settings';

export const TEACH_ORDER: NoteKey[] = ['animal', 'pier', 'fleet', 'diver']; // the diver: the way into Training
export const TEACH_DAYS = 3; // the days it's offered, counted from the first harbor that showed it

// What this browser remembers: Prefs.harborTips (model/settings.ts).
export const NO_TIPS_YET: HarborTips = { since: '', taught: [], anyTap: false };

// What to show in a harbor with these things in it (their note keys). helpShown: the Descriptions setting; with it
// off (quiet mode) the teaching stays hidden too, since it's how-it-works help like the description lines.
export function teaching(tips: HarborTips, today: string, present: NoteKey[], helpShown = true): { pill: boolean; ring: NoteKey | null } {
  if (!helpShown) return { pill: false, ring: null };
  if (tips.since && today > addDays(tips.since, TEACH_DAYS - 1)) return { pill: false, ring: null };
  const ring = TEACH_ORDER.find((key) => present.includes(key) && !tips.taught.includes(key)) ?? null;
  return { pill: !tips.anyTap, ring };
}

// The first harbor that offers teaching starts its days.
export const started = (tips: HarborTips, today: string): HarborTips => (tips.since ? tips : { ...tips, since: today });

// A tap (or a keyboard's note button): the pill goes, and a ringed thing is learned.
export function tapped(tips: HarborTips, key: NoteKey, today: string): HarborTips {
  const learned = TEACH_ORDER.includes(key) && !tips.taught.includes(key);
  return { since: tips.since || today, taught: learned ? [...tips.taught, key] : tips.taught, anyTap: true };
}
