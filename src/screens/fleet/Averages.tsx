// Averages per solved puzzle (yours: guesses, hints, score; and everyone's score), and Safe passage: how often you found the fleet.
import { MODES, MODE_LIST } from '../../rules/game';
import type { Stats } from '../../model/views';
import { Description } from '../../game-pieces/Description';

const oneDecimal = (n: number | null) => (n === null ? '–' : n.toFixed(1));

export function Averages({ stats }: { stats: Stats }) {
  return (
    <>
      <table className="averages">
        <caption>Averages per solved puzzle</caption>
        <thead>
          {/* Two header rows, so it's plain which numbers are yours and which are everyone's. */}
          {/* Your three columns sit in a box of their own (.you), Everyone just outside it (Karo, Dec 24). */}
          <tr><td /><th scope="colgroup" colSpan={3} className="averages__group you you--top">You</th><th scope="col" rowSpan={2}>Everyone</th></tr>
          <tr><td /><th scope="col" className="you you--first">Guesses</th><th scope="col" className="you">Hints</th><th scope="col" className="you you--last">Score</th></tr>
        </thead>
        <tbody>
          {MODE_LIST.map((mode, i) => (
            <tr key={mode} className={i === MODE_LIST.length - 1 ? 'is-last' : undefined}>
              <th scope="row">{MODES[mode].label}</th>
              <td className="you you--first"><strong>{oneDecimal(stats.you[mode].average)}</strong></td>
              <td className="you"><strong>{oneDecimal(stats.you[mode].hints)}</strong></td>
              <td className="you you--last averages__score"><strong>{oneDecimal(stats.you[mode].score)}</strong></td>
              <td><strong>{oneDecimal(stats.everyone[mode])}</strong></td>
            </tr>
          ))}
          {/* Safe passage: how often you found the fleet. A loss adds no score, but it counts here. */}
          {MODE_LIST.some((m) => (stats.you[m].played ?? 0) > 0) && (
            <tr className="averages__passed">
              <td colSpan={5}>
                <span>Safe passage</span>
                {MODE_LIST.map((m) => {
                  const played = stats.you[m].played ?? 0;
                  return (
                    <span key={m}> &nbsp;·&nbsp; {MODES[m].label} <b>{played ? `${Math.round((stats.you[m].solved / played) * 100)}%` : '–'}</b>{played > 0 && <small> ({stats.you[m].solved}/{played})</small>}</span>
                  );
                })}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <Description className="averages__note">
        Score = guesses + hints (Lookout +1, paid Spyglass +2).<br />
        Safe passage: how often you found the fleet, out of every game you finished.
      </Description>
    </>
  );
}
