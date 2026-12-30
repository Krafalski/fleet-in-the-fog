// The orca (docs/mockups/orca.html): beat or tie Knuth on the day's Open Sea and she comes to
// the harbor, taking turns with the day's animal. In the 40 × 32 drawing every animal uses: sleek, crisp black and
// white (not the shark's cream, so the two never look alike), her fin swept back, a big eye patch, a half-egg patch
// on her side, a paddle of a side fin, and curling flukes straight out behind (the blue whale's go up, the
// humpback's down). The tail stock starts inside her body, so it rocks without coming loose. Her black parts carry
// a thin edge (--orca-fin-edge: none by day, light at dusk and in Storm) so she never sinks into a dark background.
const INK = '#26313D';
const WHITE = '#F7FBFC';

export function OrcaDrawing({ size = 1 }: { size?: number }) {
  return (
    <g transform={`scale(${size})`}>
      <g className="orca__tail">
        <path className="orca__ink" d="M11 16.1 Q7 16.3 4.8 16.2 Q3.6 12.6 0.2 11.4 Q0.8 14.6 2.6 16.7 Q1.2 18.8 0.8 21.4 Q3.8 19.6 4.8 17.4 Q7 17.6 11 18.8 Z" fill={INK} />
      </g>
      <path className="orca__fin orca__ink" d="M18.2 12.3 Q19.6 8 18.6 3.4 Q23 6.4 24.6 11.9 Z" fill={INK} />
      <path className="orca__ink" d="M5.5 16.9 Q12.5 12 24 11.6 Q34 11.4 38.6 15.6 Q39.1 18.6 34 19.8 Q26 21.1 15 19.7 Q9 18.9 5.5 16.9 Z" fill={INK} />
      <ellipse cx="16" cy="13.8" rx="3.2" ry="0.75" transform="rotate(-14 16 13.8)" fill="#7D8A94" />
      <path d="M16 19.8 Q26 21.1 34 19.8 Q37.6 19 38.9 16.6 Q35 18.4 28 18.8 Q22 19.1 17 19.7 Z" fill={WHITE} />
      <path d="M10.8 17.6 Q11.3 14.9 14 15.1 Q16.6 15.4 17.1 18.3 Q13.9 18.2 10.8 17.6 Z" transform="translate(-0.8 1.2) rotate(4.5 14 17.9)" fill={WHITE} />
      <ellipse cx="30.4" cy="14.4" rx="3.8" ry="1.4" transform="rotate(9 30.4 14.4)" fill={WHITE} />
      <circle cx="35.4" cy="16.1" r="0.7" fill="#F1E6CC" />
      <path className="orca__ink" d="M26.2 19.6 Q27.8 23.4 25 25.9 Q22.8 27 22.4 25.4 Q23.8 22.8 22.2 19.9 Z" fill={INK} />
    </g>
  );
}

// Just her fin, for her turn-taking move (the harbor: TrainingVisitors.tsx), in the same drawing's units.
export function OrcaFin() {
  return <path className="orca__zip-fin" d="M18.2 12.3 Q19.6 8 18.6 3.4 Q23 6.4 24.6 11.9 Z" fill={INK} />;
}
