// Words about the game for screen readers: the game's heading, and what the newest row's marks say.
import { formatDate } from '../../rules/dates';
import { MODES, isCurrentBoard, isPractice } from '../../rules/game';
import { slotsOf } from '../../rules/reducer';
import { SHIP_KINDS, SHIP_NAMES } from '../../rules/ships';
import type { GameState } from '../../model/game';

// "Today's fleet, Bay", "Practice fleet, Open Sea", "Bay fleet, 2026". The top bar already shows the date.
// Practice names its own setup: "Practice fleet, 6 spots, totals only".
export function gameHeading(state: Pick<GameState, 'mode' | 'dateKey' | 'perSpot' | 'slots'>, today: string): string {
  const { mode, dateKey } = state;
  if (isPractice(mode)) return `Practice fleet, ${slotsOf(state)} spots, ${state.perSpot ? 'marks under each ship' : 'totals only'}`;
  const noon = mode === 'easy-noon' || mode === 'hard-noon' ? 'noon ' : '';
  return isCurrentBoard(dateKey, mode, today) ? `Today's ${noon}fleet, ${MODES[mode].label}` : `${MODES[mode].label} ${noon}fleet, ${formatDate(dateKey)}`;
}

// The words for each Bay mark. One list, so the row read-out and the marks under the ships always agree.
export const SPOT_WORDS = { exact: 'right spot', near: 'wrong spot', miss: 'not in the fleet' } as const;

// "Row 2: Blue tug right spot, Coral yacht not in the fleet, …" (Bay) or "Row 2: 1 right spot, 2 wrong spot".
export function rowNote(state: GameState): string {
  const last = state.guesses.length - 1;
  const marks = last < 0 ? null : state.feedback[last];
  if (!marks) return '';
  return `Row ${last + 1}: ` + (state.perSpot && marks.spots
    ? state.guesses[last].map((ship, i) => `${SHIP_NAMES[SHIP_KINDS[ship]]} ${SPOT_WORDS[marks.spots![i]]}`).join(', ')
    : `${marks.exact} right spot, ${marks.near} wrong spot`);
}
