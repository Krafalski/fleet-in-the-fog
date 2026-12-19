// Boats in words and looks, worked out from the player's progress: which looks a boat has earned, which one it
// sails in, what a boat is called and what it needs. The mystery (ghost) boat keeps its secret until it's earned.
import { GEM_NAME, GEM_OF } from '../../art/Boat';
import { showAllColorways } from '../../data/config';
import { GHOST_DARK, MYSTERY_BADGE, STEPS, STREAK_MONTHS, TRACK_NAME, WINS_PER_BOAT, YEAR_BOAT, isStreakStep, stepKey, stepNeeds, stepToGo } from '../../rules/badges';
import { formatDate } from '../../rules/dates';
import type { BoatDetail } from './fleetTypes';
import type { Colorway } from './StreakFleet';
import type { Badge, Step, BoatLook } from '../../model/fleet';
import type { Progress } from '../../model/views';

// The ghost ship's two looks, and the loss that brings each one.
const GHOST_LOOKS: { look: BoatLook; label: string; key: string }[] = [
  { look: 'color', label: 'Lost in the Bay', key: MYSTERY_BADGE },
  { look: 'night', label: 'Lost on the Open Sea', key: GHOST_DARK },
];
// A streak boat's four looks, in the order they're shown: year 1 Bay, year 1 Open Sea, year 2 Bay (gold), year 2 Open Sea (jewels).
const FOUR_LOOKS: BoatLook[] = ['color', 'sea', 'gold', 'jewel'];
const LOOK_LABEL = (kind: string, look: BoatLook) =>
  look === 'color' ? 'Bay' : look === 'sea' ? 'Open Sea' : look === 'gold' ? 'Bay · Gold' : `Open Sea · ${GEM_NAME[GEM_OF[kind]] ?? 'jewels'}`;
// Older saves called the inverse colors 'year2'.
const savedLook = (look: BoatLook | undefined): BoatLook | undefined => (look === 'year2' ? 'sea' : look);

export function boatLooks({ badges: earned, looksEarned, looks, ladder }: Progress) {
  const ghostLooks = GHOST_LOOKS.filter((g) => showAllColorways || earned[g.key]);
  // The looks a boat can show right now.
  const looksFor = (kind: string): { look: BoatLook; label: string }[] => (kind === MYSTERY_BADGE
    ? ghostLooks
    : FOUR_LOOKS.filter((look) => showAllColorways || looksEarned[`${kind}:${look}`]).map((look) => ({ look, label: LOOK_LABEL(kind, look) })));
  const unlocked = (kind: string) => looksFor(kind).length;
  // The look it sails in: the one chosen, or its first earned one; grey until it has one.
  const lookOf = (kind: string): BoatLook => {
    const options = looksFor(kind);
    if (options.length === 0) return 'locked';
    return options.find((c) => c.look === savedLook(looks[kind]))?.look ?? options[0].look;
  };
  // The next look after this one, for a double tap (null with none or one earned).
  const nextLook = (kind: string): BoatLook | null => {
    const options = looksFor(kind);
    if (options.length < 2) return null;
    const at = options.findIndex((c) => c.look === lookOf(kind));
    return options[(at + 1) % options.length].look;
  };
  const earnedOn = (kind: string) => (kind === MYSTERY_BADGE
    ? [earned[MYSTERY_BADGE], earned[GHOST_DARK]].filter(Boolean).sort()[0]
    : earned[kind]);
  const describe = (badge: Badge): BoatDetail => {
    const got = Boolean(earnedOn(badge.kind));
    const secret = badge.kind === MYSTERY_BADGE && !got;
    // What the boat asks for, in general (each look's own line says how far along it is): the first win, a streak in
    // the first 60 days played, or 30 daily wins after the boat before it.
    const bayStep = STEPS.find((s) => s.kind === badge.kind && s.look === 'color')!;
    const how = badge.days === null ? badge.how
      : badge.days === 1 ? 'Your first win in a game (Bay or Open Sea)'
      : isStreakStep(bayStep) ? `${badge.how}, in your first ${STREAK_MONTHS} days`
      : badge.kind === YEAR_BOAT ? `A full year: ${bayStep.need} wins in a game`
      : `${WINS_PER_BOAT} wins in a game after the boat before it`;
    return {
      got,
      name: secret ? 'Mystery boat' : badge.name,
      how: secret ? 'Mystery' : how,
      note: secret ? 'Drifts in when you least expect it.' : badge.note,
      status: got ? `Earned ${formatDate(earnedOn(badge.kind)!, false)}` : 'Not yet in your harbor',
    };
  };
  // What one look still needs, in words: "5 of 7 Bay wins · 7 days in a row ✓", or (no streak needed) "62 of 75 Bay wins".
  const needText = (st: Step) => {
    const need = stepNeeds(st, ladder);
    const toGo = stepToGo(st, ladder);
    const have = ladder.wins[st.track];
    const winWord = (n: number) => `${TRACK_NAME[st.track]} ${n === 1 ? 'win' : 'wins'}`;
    const winsPart = toGo.wins > 0 ? `${have} of ${need.wins} ${winWord(need.wins)}` : `${need.wins} ${winWord(need.wins)} ✓`;
    if (need.days === 0) return winsPart;
    const streakPart = toGo.days > 0 ? `${need.days} days in a row (now ${ladder.streak})` : `${need.days} days in a row ✓`;
    return `${winsPart} · ${streakPart}`;
  };
  // Every look of a boat, for its card: earned ones can be picked, the rest say what they still need.
  const colorways = (badge: Badge): Colorway[] => (badge.kind === MYSTERY_BADGE
    ? ghostLooks.map((g) => ({ ...g, earned: true }))
    : badge.days === null ? []
    : FOUR_LOOKS.map((look) => {
      const st = STEPS.find((s) => s.kind === badge.kind && s.look === look)!;
      const on = looksEarned[stepKey(st)];
      return { look, label: LOOK_LABEL(badge.kind, look), earned: !!on || showAllColorways, need: on ? `Earned ${formatDate(on, false)}` : needText(st) };
    }));
  const looksDone = STEPS.filter((st) => looksEarned[stepKey(st)]).length;
  return { looksFor, unlocked, lookOf, nextLook, earnedOn, describe, colorways, looksDone };
}
