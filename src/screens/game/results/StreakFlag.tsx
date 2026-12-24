// The day streak, flying by the results heading (Karo, Dec 24: up where the eye goes first, not in the stats row):
// a little red flag, the number big, "day streak" under it.
export function StreakFlag({ streak }: { streak: number | null }) {
  return (
    <p className="streak-flag">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M6 21 V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path className="streak-flag__cloth" d="M6.8 4 H18 L15 8 L18 12 H6.8 Z" />
      </svg>
      <span className="streak-flag__count"><strong>{streak ?? '–'}</strong><span>day streak</span></span>
    </p>
  );
}
