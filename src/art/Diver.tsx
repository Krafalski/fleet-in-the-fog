// The diver (docs/mockups/training-helper-characters.html): after the day's Open
// Sea she peeks from behind her own small rock at the foot of the lighthouse cliff, one glove on the rock, the other
// arm waving. Tapping her is the way into Training, a "deep dive". The rock stays still (rocks don't bob); only she
// moves. Its foot is a wavy edge with a few ripples, so it sits in the water. Her rim follows the look (theme.css:
// --diver-rim), so she stands out on day, dusk and Storm water.
const RIM = { stroke: 'var(--diver-rim)', strokeWidth: 2.4, strokeLinejoin: 'round' as const };
const BRASS = '#C99A4B';

const face = (
  <>
    <circle cx="-8" cy="-11" r="3" fill="#2D3A4A" /><circle cx="8" cy="-11" r="3" fill="#2D3A4A" />
    <path d="M-6 -3 Q0 1 6 -3" stroke="#2D3A4A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <circle cx="-13" cy="-5" r="2.6" fill="#F2A7A0" opacity="0.7" /><circle cx="13" cy="-5" r="2.6" fill="#F2A7A0" opacity="0.7" />
  </>
);

// Behind the rock: her helmet, and the arm that waves.
export function DiverBehind() {
  return (
    <g className="diver__bob">
      <g className="diver__wave">
        <path d="M20 12 Q36 2 36 -18" stroke="#D9C7A0" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="36" cy="-21" r="6.5" fill={BRASS} {...RIM} />
      </g>
      <path d="M-22 10 Q-22 40 -18 44 L18 44 Q22 40 22 10 Q0 2 -22 10 Z" fill="#D9C7A0" {...RIM} />
      <circle cx="21" cy="-31" r="3.5" fill="#E2B65A" {...RIM} />
      <circle cx="0" cy="-8" r="26" fill={BRASS} {...RIM} />
      <circle cx="0" cy="-8" r="17" fill="#8C6A33" /><circle cx="0" cy="-8" r="14" fill="#DCEBF1" />
      {face}
      <circle cx="-25" cy="-8" r="5" fill="#B3863C" {...RIM} /><circle cx="25" cy="-8" r="5" fill="#B3863C" {...RIM} />
    </g>
  );
}

// In front: her rock (still), the glove resting on it, and the ripples round its foot.
export function DiverRock() {
  return (
    <>
      <path className="diver__rock" d="M-68 76 Q-60 16 -8 8 Q52 4 68 48 L76 76 Q64 82 52 76 Q40 82 28 76 Q16 82 4 76 Q-8 82 -20 76 Q-32 82 -44 76 Q-56 82 -68 76 Z" />
      <g className="diver__bob">
        <path d="M-14 14 Q-26 22 -28 30" stroke="#D9C7A0" strokeWidth="9" fill="none" strokeLinecap="round" />
        <circle cx="-29" cy="31" r="6.5" fill={BRASS} {...RIM} />
      </g>
      <path className="diver__ripples" d="M-92 78 q12 -6 24 0 M80 78 q12 -6 24 0 M-60 92 q16 -6 32 0 t32 0 M16 94 q16 -6 32 0" />
    </>
  );
}
