// The race to the fleet, under the two whole games on Our solutions: after each row, how many fleets were left (a
// bar that shrinks as the clues close in) and how many spots were locked in (blocks out of the fleet's spots), yours
// beside the helper's. Real tables, so screen readers hear the numbers; the bars and blocks are only drawn.
import type { CSSProperties, ReactNode } from 'react';
import { infoGained } from '../../rules/solver/fleets';
import type { ReviewRow } from '../../rules/solver/fromGame';

type Props = { helperName: string; yourRows: ReviewRow[]; helperRows: ReviewRow[]; slots: number };

export function RaceCard({ helperName, yourRows, helperRows, slots }: Props) {
  const rows = Math.max(yourRows.length, helperRows.length);
  const isFleet = (r: ReviewRow | undefined) => r?.feedback?.exact === slots;
  // A row past someone's last: "found on row 4" in the first table, a dash in the second.
  const past = (game: ReviewRow[]) => (isFleet(game[game.length - 1]) ? `found on row ${game.length}` : '—');

  const left = (game: ReviewRow[], i: number): ReactNode => {
    const r = game[i];
    if (!r) return <span className="race-card__done">{past(game)}</span>;
    if (!r.after) return '—';
    const shrink = isFleet(r) ? 0 : 1 - infoGained(r.after.left, slots);
    return (
      <span className="race-card__cell">
        <span className="race-card__bar" style={{ '--fill': `${Math.round(shrink * 100)}%` } as CSSProperties} aria-hidden="true" />
        <span className="race-card__n">{isFleet(r) ? 'found' : r.after.left.toLocaleString('en-US')}</span>
      </span>
    );
  };
  const locked = (game: ReviewRow[], i: number): ReactNode => {
    const r = game[i];
    if (!r?.after) return <span className="race-card__done">—</span>;
    const n = r.after.known.spots.filter((s) => s !== null).length;
    return (
      <span className="race-card__blocks">
        {Array.from({ length: slots }, (_, j) => <i key={j} className={j < n ? 'is-on' : undefined} aria-hidden="true" />)}
        <span className="visually-hidden">{n} of {slots}</span>
      </span>
    );
  };
  const table = (caption: string, cell: (game: ReviewRow[], i: number) => ReactNode) => (
    <table>
      <caption>{caption}</caption>
      <thead><tr><td /><th scope="col">You</th><th scope="col">{helperName}</th></tr></thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}><th scope="row">Row {i + 1}</th><td>{cell(yourRows, i)}</td><td>{cell(helperRows, i)}</td></tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <section className="training-card race-card" aria-labelledby="race-title">
      <h2 id="race-title">The race to the fleet</h2>
      {table('Fleets left after each row (the bar shrinks as you close in)', left)}
      {table(`Spots locked in after each row (out of ${slots})`, locked)}
    </section>
  );
}
