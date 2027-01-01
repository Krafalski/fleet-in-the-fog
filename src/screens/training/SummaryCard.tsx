// Summary: you and the helper side by side (skill, luck, steps), then a friendly line, luck when it decided the game,
// and the hints you used. Hints don't change skill: skill is how well each row used what you knew, hints included.
import { hintRowsGuessed, stepsOf } from '../../rules/solver/fromGame';
import { hintsInAll, hintsLine } from '../../rules/hintCount';
import { luckLine, OLD_HINTS_NOTE, summaryLine } from '../../rules/solver/explain';
import type { RowScore } from '../../rules/solver/stats';
import type { GameState } from '../../model/game';

// Each game's row scores (null while worked out): yours, and the helper's own game.
export type GameScores = { you: (RowScore | null)[]; own: (RowScore | null)[] };
type Props = { game: GameState; helperName: string; helperSteps: number | null; scores: GameScores }; // helperSteps: null while it plays

const ROWS = [
  { name: 'Skill', hint: 'Did each guess narrow the fleets well?', key: 'skill' as const },
  { name: 'Luck', hint: 'Did your clues rule out more than expected?', key: 'luck' as const },
];

// A whole game's skill or luck: the average of its rows, once every row is in.
export const complete = (scores: (RowScore | null)[]): RowScore[] | null =>
  scores.length > 0 && scores.every((s) => s !== null) ? (scores as RowScore[]) : null;
const average = (scores: RowScore[] | null, key: 'skill' | 'luck') =>
  scores ? String(Math.round(scores.reduce((sum, s) => sum + s[key], 0) / scores.length)) : '—';

export function SummaryCard({ game, helperName, helperSteps, scores }: Props) {
  const you = complete(scores.you), own = complete(scores.own);
  const luck = you && own ? luckLine(you, own, helperName) : null;
  return (
    <section className="training-card summary-card" aria-labelledby="summary-title">
      <h2 id="summary-title">Summary</h2>
      <table className="summary-card__table">
        <thead><tr><td /><th scope="col">You</th><th scope="col">{helperName}</th></tr></thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}<small>{row.hint}</small></th>
              <td>{average(you, row.key)}</td>
              <td>{average(own, row.key)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Steps<small>Guesses and hints to find the fleet</small></th>
            <td>{stepsOf(game)}</td>
            <td>{helperSteps === null ? '—' : stepsOf(game, helperSteps)}</td>
          </tr>
        </tbody>
      </table>
      {helperSteps !== null && <p className="training-card__line">{summaryLine(game, helperName, stepsOf(game, helperSteps))}</p>}
      {luck && <p className="training-card__line">{luck}</p>}
      <p className="training-card__line">{hintsLine(hintsInAll(game))}</p>
      {hintRowsGuessed(game) && <p className="training-card__known">{OLD_HINTS_NOTE}</p>}
    </section>
  );
}
