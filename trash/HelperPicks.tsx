// The helper's top picks for this row, from your clues so far, each with what the helper weighs: the most fleets it
// could leave (the pilot, the ferry captain) or how many it leaves on average (the mapmaker). The one it plays is marked.
import { Boat } from '../../art/Boat';
import { SHIP_KINDS, SHIP_NAMES } from '../../rules/ships';
import type { Helper } from '../../rules/review';
import type { Field, Pick } from '../../rules/solver/stats';

type Props = { helper: Helper; helperName: string; row: number; field: Field | null }; // field: null while it's worked out

const count = (n: number) => Math.round(n).toLocaleString('en-US');
const weighs = (helper: Helper, pick: Pick) => (helper === 'explorer' ? `about ${count(pick.avg)} left` : `at most ${count(pick.worst)} left`);

export function HelperPicks({ helper, helperName, row, field }: Props) {
  return (
    <section className="training-card helper-picks" aria-label={`${helperName}'s picks for row ${row + 1}`}>
      <h3>{helperName}'s picks for row {row + 1}</h3>
      <ol className="helper-picks__list">
        {(field?.top ?? [null, null, null]).map((pick, i) => (
          <li key={i}>
            {pick ? (
              <>
                <span className="visually-hidden">{pick.guess.map((s) => SHIP_NAMES[SHIP_KINDS[s]]).join(', ')}.</span>
                <span className="review-row__sea review-row__sea--picks" aria-hidden="true">
                  {pick.guess.map((s, j) => <span key={j} className="review-row__slot"><Boat kind={SHIP_KINDS[s]} size={0.45} /></span>)}
                </span>
                <span className="helper-picks__skill">{weighs(helper, pick)}</span>
                {i === 0 && <span className="helper-picks__played">its pick</span>}
              </>
            ) : <><span className="review-row__sea review-row__sea--small" /><b>—</b></>}
          </li>
        ))}
      </ol>
    </section>
  );
}
