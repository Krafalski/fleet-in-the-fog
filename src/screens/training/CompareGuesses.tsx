// Comparing our guesses for this row: your number, what it means, the helper's number.
import type { RowScore } from '../../rules/solver/stats';

type Props = { helperName: string; you: RowScore | null; helper: RowScore | null }; // null while it's worked out

const round = (n: number) => Math.round(n).toLocaleString('en-US');
const percent = (chance: number) => (chance === 0 ? '0%' : chance < 0.005 ? 'under 1%' : `${Math.round(chance * 100)}%`);
const LINES: { label: string; value: (s: RowScore) => string }[] = [
  { label: 'Skill', value: (s) => String(s.skill) },
  { label: 'Luck', value: (s) => String(s.luck) },
  { label: 'Fleets left, expected', value: (s) => round(s.expected) },
  { label: 'Fleets left, actual', value: (s) => round(s.left) },
  { label: 'Chance it was the fleet', value: (s) => percent(s.chance) },
];

export function CompareGuesses({ helperName, you, helper }: Props) {
  return (
    <section className="training-card compare-guesses" aria-label="Comparing our guesses">
      <h3>Comparing our guesses</h3>
      <table className="compare-guesses__table">
        <thead><tr><th scope="col">You</th><td /><th scope="col">{helperName}</th></tr></thead>
        <tbody>
          {LINES.map(({ label, value }) => (
            <tr key={label}><td>{you ? value(you) : '—'}</td><th scope="row">{label}</th><td>{helper ? value(helper) : '—'}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
