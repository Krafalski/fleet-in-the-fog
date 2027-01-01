// Everything Mentor shows for the game on screen (docs/MENTOR-PLAN.md): each logged row's count and marks, the
// outlook of the row being built once it's full, and the two helpers' picks for it. The counts are worked out here
// (memoized on the rows and hints); the picks come from the solver worker (data/solver.ts), and an answer for an
// older board is dropped.
import { useEffect, useMemo, useRef, useState } from 'react';
import { askHelper } from '../../../data/solver';
import { mentorClues, mentorState, outlookOf, type MentorRow, type Outlook } from '../../../rules/solver/mentor';
import { slotsOf } from '../../../rules/reducer';
import type { Fleet } from '../../../rules/solver/fleets';
import type { GameState } from '../../../model/game';

export type MentorHelper = 'steady' | 'knuth';
export type MentorPick = { guess: Fleet } & Outlook;
export type Mentor = { rows: MentorRow[]; left: number; preview: Outlook | null; picks: Partial<Record<MentorHelper, MentorPick>> };

export function useMentor(game: GameState, on: boolean): Mentor | null {
  const over = game.status !== 'playing';
  // The board changes only when a row is logged or a hint is used.
  const boardKey = `${game.dateKey}|${game.guesses.length}|${game.hintLog?.length ?? 0}|${game.ruledOut.length}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- boardKey stands for the rows and hints
  const state = useMemo(() => (on ? mentorState(game) : null), [on, boardKey]);

  // The helpers' picks for the next row, once a row is logged, while the game is on.
  const [picks, setPicks] = useState<{ key: string; picks: Mentor['picks'] }>({ key: '', picks: {} });
  const asked = useRef('');
  useEffect(() => {
    if (!state || over || game.guesses.length === 0 || asked.current === boardKey) return;
    asked.current = boardKey;
    const clues = mentorClues(game);
    const ask = (helper: MentorHelper) => askHelper({ helper, clues, slots: slotsOf(game), dateKey: game.dateKey }).then((guess) => {
      if (asked.current !== boardKey) return;
      setPicks((was) => ({ key: boardKey, picks: { ...(was.key === boardKey ? was.picks : {}), [helper]: { guess, ...outlookOf(guess, state.fleets) } } }));
    });
    ask('steady');
    ask('knuth');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boardKey stands for the rows and hints
  }, [state, over, boardKey]);

  if (!state) return null;
  const full = game.current.every((ship) => ship !== null);
  return {
    rows: state.rows,
    left: state.fleets.length,
    preview: full && !over ? outlookOf(game.current as Fleet, state.fleets) : null,
    picks: picks.key === boardKey ? picks.picks : {},
  };
}
