// The words on the results panel's boat card: what a boat look is called, and, when nothing new came today,
// the next boat being worked toward and what it still needs. Pure: given the fleet, here are the words.
import { BADGES, STEPS, TRACK_NAME, YEAR_BOAT, gapOf, isStreakStep, stepHow, stepKey, stepNeeds, stepToGo, trackSteps, type Ladder } from './badges';
import type { Track } from '../model/ids';
import type { Step } from '../model/fleet';

// 'Bay · 7 days in a row' (year 1: how the boat is earned) or 'Open Sea · gold' (year 2: its colors).
export function stepLabel(step: Step): string {
  if (step.year === 1) return `${TRACK_NAME[step.track]} · ${stepHow(step)}`;
  return `${TRACK_NAME[step.track]} · ${step.look === 'gold' ? 'gold' : 'jewel tones'}`;
}

// The card for a look just earned: a label (a new boat, or a new look of a boat already in the fleet) and a line
// saying what earned it, as a sentence ("Yours for your first Open Sea win."). firstOfKind: no other look of this
// boat was in the fleet before this game.
export type NewStepCard = { tag: 'New boat' | 'New look'; line: string };
const WHERE: Record<Track, string> = { bay: 'in the Bay', sea: 'on the Open Sea' };
export function newStepCard(step: Step, firstOfKind: boolean): NewStepCard {
  const tag = firstOfKind ? 'New boat' : 'New look';
  const game = TRACK_NAME[step.track];
  if (step.year === 2) return { tag, line: `Yours in ${step.look === 'gold' ? 'gold' : 'jewel tones'}, for another year ${WHERE[step.track]}.` };
  if (step.need === 1) return { tag, line: `Yours for your first ${game} win.` };
  if (step.kind === YEAR_BOAT) return { tag, line: `Yours for a full year: ${step.need} ${game} wins.` };
  if (isStreakStep(step)) return { tag, line: `Yours for ${stepHow(step)} ${WHERE[step.track]}.` };
  return { tag, line: `Yours for ${gapOf(step)} more ${game} wins.` };
}

// The boat being worked toward in this track, greyed on the card, with what it still needs. Once every look in
// the track is in, the last one, with "Every … look". null only if the track has no boats at all.
// ladder null = not loaded yet: the needs line waits ("Almost there").
// toGo: the buoy beside the boat: whichever is further out, days in a row or wins; null when there's
// nothing to count (every look in, or almost there).
// counts: what the buoy's number counts (days in a row, or wins in this game).
export type NextBoatCard = { kind: string; title: string; line: string; toGo: number | null; counts: 'days' | 'wins' | null };
export function nextBoatCard(track: Track, looksEarned: Record<string, string>, ladder: Ladder | null): NextBoatCard | null {
  const inTrack = trackSteps(track);
  const next = inTrack.find((st) => !looksEarned[stepKey(st)]);
  const last = [...inTrack].reverse().find((st) => looksEarned[stepKey(st)]);
  const shown = next ?? last;
  if (!shown) return null;
  const name = TRACK_NAME[track];
  if (!next) return { kind: shown.kind, title: shown.name, line: `Every ${name} look, both years`, toGo: null, counts: null };
  const colors = next.year === 2 ? (next.look === 'gold' ? ' in gold' : ' in jewel tones') : '';
  // One short line: whichever is further from done, the streak ("5/30 day streak") or the wins ("38/75 Bay wins").
  const toGo = ladder ? stepToGo(next, ladder) : null;
  const need = ladder ? stepNeeds(next, ladder) : null;
  const needs = !ladder || !toGo || !need || (toGo.wins === 0 && toGo.days === 0) ? 'Almost there'
    : toGo.days >= toGo.wins ? `${ladder.streak}/${need.days} day streak`
    : `${ladder.wins[track]}/${need.wins} ${name} ${need.wins === 1 ? 'win' : 'wins'}`;
  const further = toGo ? Math.max(toGo.wins, toGo.days) : 0;
  const counts = !toGo || further === 0 ? null : toGo.days >= toGo.wins ? 'days' : 'wins';
  return { kind: next.kind, title: `Next up: ${next.name}${colors}`, line: needs, toGo: further > 0 ? further : null, counts };
}

// ---------- boat names in sentences ----------

// "Canoe", "Raft in gold", "Outrigger in jewel tones": a step's name as a player would say it.
export function stepName(step: Step): string {
  return step.year === 2 ? `${step.name} in ${step.look === 'gold' ? 'gold' : 'jewel tones'}` : step.name;
}

// "a Canoe", "an Outrigger".
export const withArticle = (name: string) => `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}`;

// Boats by kind, for a sentence: "the Canoe", "the Kayak and the Canoe", "the Paper boat, the Kayak and the Canoe".
export function boatList(kinds: string[]): string {
  const names = kinds.map((k) => `the ${BADGES.find((b) => b.kind === k)?.name ?? k}`);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] ?? '';
}

// ---------- the welcome card ----------

// The next boat to tease on the welcome card: from whichever track (Bay or Open Sea) the player is further along in,
// so it's always a new boat, never one already earned in the other track. A tie shows the Bay boat (its colors are
// the ones people expect). null once every look is in.
export function nextNewBoat(looksEarned: Record<string, string>): Step | null {
  const options = (['bay', 'sea'] as const)
    .map((track) => STEPS.find((st) => st.track === track && !looksEarned[stepKey(st)]))
    .filter((st): st is Step => !!st)
    .map((st) => ({ st, along: STEPS.indexOf(st) - STEPS.findIndex((x) => x.track === st.track) }));
  options.sort((a, b) => b.along - a.along); // stable: Bay stays first on a tie
  return options[0]?.st ?? null;
}

// ---------- the harbor ----------

// The boat earned most recently (on a day with several, the biggest of them). earned: boat kind -> day first earned.
export function newestBoat(earned: Record<string, string>): string | null {
  let best: string | null = null;
  for (const b of BADGES) {
    const on = earned[b.kind];
    if (on && (best === null || on >= earned[best])) best = b.kind;
  }
  return best;
}

// The next boat to come into the harbor: the first boat not yet earned in any look. null once every boat is in.
export function nextHarborBoat(earned: Record<string, string>): string | null {
  return BADGES.find((b) => !earned[b.kind])?.kind ?? null;
}
