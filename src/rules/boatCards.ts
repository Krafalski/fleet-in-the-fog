// The words on the results panel's boat card: what a boat look is called, and, when nothing new came today,
// the next boat being worked toward and what it still needs. Pure: given the fleet, here are the words.
import { BADGES, STEPS, TRACK_NAME, stepKey, stepToGo } from './badges';
import type { Track } from '../model/ids';
import type { Step, Wins } from '../model/fleet';

// 'Bay · 7 days in a row' (year 1: how the boat is earned) or 'Open Sea · gold' (year 2: its colors).
export function stepLabel(step: Step): string {
  if (step.year === 1) return `${TRACK_NAME[step.track]} · ${BADGES.find((b) => b.kind === step.kind)!.how}`;
  return `${TRACK_NAME[step.track]} · ${step.look === 'gold' ? 'gold' : 'jewel tones'}`;
}

const more = (n: number, one: string, many: string) => `${n} more ${n === 1 ? one : many}`;

// The boat being worked toward in this track, greyed on the card, with what it still needs. Once every look in
// the track is in, the last one, with "Every … look". null only if the track has no boats at all.
// streak null = not loaded yet: the needs line waits ("Almost there").
export function nextBoatCard(track: Track, looksEarned: Record<string, string>, wins: Wins, streak: number | null): { kind: string; title: string; line: string } | null {
  const inTrack = STEPS.filter((st) => st.track === track);
  const next = inTrack.find((st) => !looksEarned[stepKey(st)]);
  const last = [...inTrack].reverse().find((st) => looksEarned[stepKey(st)]);
  const shown = next ?? last;
  if (!shown) return null;
  const name = TRACK_NAME[track];
  if (!next) return { kind: shown.kind, title: shown.name, line: `Every ${name} look, both years` };
  const colors = next.year === 2 ? (next.look === 'gold' ? ' in gold' : ' in jewel tones') : '';
  const toGo = streak !== null ? stepToGo(next, wins, streak) : null;
  const needs = toGo && (toGo.wins > 0 || toGo.days > 0)
    ? [toGo.wins > 0 && more(toGo.wins, `${name} win`, `${name} wins`), toGo.days > 0 && more(toGo.days, 'day in a row', 'days in a row')].filter(Boolean).join(' · ')
    : 'Almost there';
  return { kind: next.kind, title: `Next ${name} boat: ${next.name}${colors}`, line: needs };
}
