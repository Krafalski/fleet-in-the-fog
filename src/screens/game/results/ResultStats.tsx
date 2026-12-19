import type { DayStats } from '../../../model/community';
// The day's numbers: score, guesses, hints, streak and the harbor's average, and how many found the fleet.

type Props = { won: boolean; points: number; guesses: number; hints: number; streak: number | null; everyone: DayStats | null; isToday: boolean };

export function ResultStats({ won, points, guesses, hints, streak, everyone, isToday }: Props) {
  // The harbor's average winning score. "–" until someone has won this board (no average yet, never NaN).
  const harborScore = everyone && (everyone.won ?? 1) > 0 && Number.isFinite(everyone.average) ? everyone.average.toFixed(1) : '–';
  return (
    <>
      <div className="stats">
        <div className="stats__score"><strong>{won ? points : '–'}</strong><span>Score</span></div>
        <div><strong>{guesses}</strong><span>{guesses === 1 ? 'Guess' : 'Guesses'}</span></div>
        <div><strong>{hints}</strong><span>{hints === 1 ? 'Hint' : 'Hints'}</span></div>
        <div><strong>{streak ?? '–'}</strong><span>Day streak</span></div>
        {/* Everyone's average winning score on this board: "today" for today's, plain "Everyone" for a past day. */}
        <div><strong>{harborScore}</strong><span>{isToday ? 'Everyone today' : 'Everyone'}</span></div>
        {/* How many players found this board's fleet. Shows once the server sends a won count. */}
        {everyone && everyone.won !== undefined && everyone.players > 0 && (
          <p className="stats__harbor">
            <b>{Math.round((everyone.won / everyone.players) * 100)}%</b> had safe passage{isToday ? ' today' : ''} <span>({everyone.won} of {everyone.players})</span>
          </p>
        )}
      </div>
      <p className="stats__note">Score = guesses + hints (Lookout +1, paid Spyglass +2).</p>
    </>
  );
}
