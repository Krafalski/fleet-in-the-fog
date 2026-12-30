// One row's notes: skill, luck, fleets left and info gained for each of your rows so far, then what this row did,
// any hints used before it, a tip when one fits, and what you could have known.
import { useMemo } from 'react';
import { couldHaveKnown, factLine, hintLines, OLD_HINTS_NOTE, skillText, tipFor } from '../../rules/solver/explain';
import { infoGained } from '../../rules/solver/fleets';
import { hintRowsGuessed, type ReviewRow } from '../../rules/solver/fromGame';
import type { RowScore } from '../../rules/solver/stats';
import type { GameState } from '../../model/game';

type Props = { game: GameState; row: number; rows: ReviewRow[]; scores: (RowScore | null)[] }; // rows, scores: yours

const shown = (n: number | undefined) => (n === undefined ? '—' : n.toLocaleString('en-US'));

export function RowNotes({ game, row, rows, scores }: Props) {
  const after = rows[row].after;
  const lines = useMemo(() => {
    const knownAfter = rows.flatMap((r) => (r.after ? [r.after.known] : []));
    return {
      hints: hintLines(game, row),
      fact: after ? factLine(game, row, after.left) : null,
      tip: tipFor(game, row, after?.known ?? null),
      known: knownAfter.length > row ? couldHaveKnown(game, row, knownAfter) : [],
    };
  }, [game, row, rows, after]);
  const slots = game.guesses[0].length;
  return (
    <section className="training-card row-notes" aria-label={`Row ${row + 1} notes`}>
      {/* A heading like Comparing our guesses beside it, so the two tables' rows line up. */}
      <h3>Your stats</h3>
      <table className="row-notes__table">
        <thead><tr><td /><th scope="col">Skill</th><th scope="col">Luck</th><th scope="col">Fleets left</th><th scope="col">Info gained</th></tr></thead>
        <tbody>
          {rows.slice(0, row + 1).map((r, i) => (
            <tr key={i} className={i === row ? 'is-step' : undefined}>
              <th scope="row">Row {i + 1}</th>
              <td>{scores[i] ? skillText(scores[i]!) : '—'}</td>
              <td>{shown(scores[i]?.luck)}</td>
              <td>{shown(r.after?.left)}</td>
              <td>{r.after ? `${Math.round(infoGained(r.after.left, slots) * 100)}%` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {lines.hints.map((line) => <p key={line} className="training-card__line">{line}</p>)}
      {lines.hints.length > 0 && hintRowsGuessed(game) && <p className="training-card__known">{OLD_HINTS_NOTE}</p>}
      {lines.fact && <p className="training-card__line">{lines.fact}</p>}
      {lines.tip && <p className="training-card__tip">Tip: {lines.tip}</p>}
      {lines.known.map((line) => <p key={line} className="training-card__known">{line}</p>)}
    </section>
  );
}
