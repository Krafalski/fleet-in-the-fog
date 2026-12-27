// Each row's numbers (skill, luck and the rest: rules/solver/stats.ts). Every row needs its field, every guess weighed
// against the fleets left before it, which comes from the worker: before each of your rows up to the one shown (row
// steps), and before every row of yours and of the helper's own game (the Summary and Our solutions, for the overall
// skill and luck). A row's numbers are worked out once its field, and for the helper's rows its guess, has arrived.
import { useEffect, useMemo, useState } from 'react';
import { askField } from '../../../data/solver';
import { cluesFor, scoreRow } from '../../../rules/solver/fromGame';
import type { Field, RowScore } from '../../../rules/solver/stats';
import type { Fleet } from '../../../rules/solver/fleets';
import type { Helper, ReviewStep } from '../../../rules/review';
import type { GameState } from '../../../model/game';
import { gameShownBy, type HelperRows } from './useHelperRows';

// Whose row: yours, the helper's from your clues, or a row of the helper's own game.
export type Who = 'you' | 'clues' | 'own';
export type ScoreFor = (who: Who, row: number) => RowScore | null; // null while worked out

export function useRowScores(game: GameState | null | undefined, key: string, helper: Helper, shown: ReviewStep | undefined,
  { pickFor, gameOf }: HelperRows): ScoreFor {
  const [fields, setFields] = useState<Record<string, Field>>({});
  const own = gameOf('own');
  const ownRows = useMemo(() => own?.map((r) => r.ships!) ?? null, [own]);
  const overall = gameShownBy(shown) === 'own';
  const fieldRows = shown?.kind === 'row' ? shown.row + 1 : overall ? game?.guesses.length ?? 0 : 0;
  useEffect(() => {
    if (!game) return;
    const ask = (who: Who, row: number, rows: Fleet[]) => {
      const id = `${key}:${helper}:${who}:${row}`;
      askField({ helper, clues: cluesFor(game, row, rows), slots: game.guesses[0].length, dateKey: game.dateKey })
        .then((field) => setFields((old) => (old[id] ? old : { ...old, [id]: field })));
    };
    for (let row = 0; row < fieldRows; row++) ask('you', row, game.guesses);
    if (overall && ownRows) ownRows.forEach((_, row) => ask('own', row, ownRows));
  }, [game, key, helper, fieldRows, overall, ownRows]);

  const picks = game?.guesses.map((_, row) => pickFor(row)?.ships ?? null) ?? [];
  const pickKey = picks.map((p) => p?.join('') ?? '').join('|'); // stands for the picks in the memo below
  const scores = useMemo(() => {
    const out: Record<string, RowScore> = {};
    if (!game) return out;
    const base = `${key}:${helper}`;
    game.guesses.forEach((_, row) => {
      const field = fields[`${base}:you:${row}`];
      if (!field) return;
      out[`you:${row}`] = scoreRow(game, row, field);
      if (picks[row]) out[`clues:${row}`] = scoreRow(game, row, field, picks[row]!);
    });
    ownRows?.forEach((guess, row) => {
      const field = fields[`${base}:own:${row}`];
      if (field) out[`own:${row}`] = scoreRow(game, row, field, guess, ownRows);
    });
    return out;
  }, [game, key, helper, fields, pickKey, ownRows]); // eslint-disable-line react-hooks/exhaustive-deps
  return (who, row) => scores[`${who}:${row}`] ?? null;
}
