// The cups: harbor water to the brim, and the little paper boat from day one floating on top.
//   <Trophy size={1.5} />                         the gold cup, the paper boat afloat
//   <Trophy size={1.5} locked />                  grey, not earned yet
//   <Trophy metal="silver" won="2027-12-24" />    engraved with the day it was won: "December · 24", "20 · 27" on the base
//   <Trophy boat={false} />                       just water (in the harbor, where a boat would look sunk)
//   <Trophy treasure />                           year two: heaped with gold coins and gems, pearls spilling over
// The year's cups (Karo, Dec 24; docs/mockups/trophy-*.html): silver for the Bay, gold for the Open Sea.
import type { CSSProperties } from 'react';
import { dateParts } from '../rules/dates';

export type CupMetal = 'gold' | 'silver';
const METALS: Record<CupMetal, { body: string; shade: string; handle: string; shine: string; ink: string }> = {
  gold: { body: '#E2B04A', shade: '#C99A35', handle: '#B8862E', shine: '#F4D488', ink: '#9E7424' },
  silver: { body: '#C8D0D7', shade: '#A5AFB8', handle: '#8C96A0', shine: '#F2F5F7', ink: '#7E8994' },
};
const COINS: [number, number][] = [[19, 30.5], [24, 30.5], [29, 30.5], [34, 30.5], [39, 30.5], [44, 30.5], [49, 30.5], [54, 30.5], [59, 30.5], [61.5, 30.5], [22, 27.5], [27, 27.5], [37, 27.5], [42, 27.5], [47, 27.5], [57, 27.5], [25, 24.5], [35, 24.5], [40, 24.5], [50, 24.5], [55, 24.5], [29, 21.5], [34, 21.5], [44, 21.5], [52, 21.5], [32, 18.5], [37, 18.5], [47, 18.5], [36, 15.5], [45, 15.5], [40, 13]];
const GEMS: [number, number, string][] = [[32, 27.5, '#3F8FD1'], [52, 27.5, '#9B5BC9'], [30, 24.5, '#43A86B'], [45, 24.5, '#D94A5A'], [39, 21.5, '#43A86B'], [49, 21.5, '#3F8FD1'], [42, 18.5, '#9B5BC9'], [41, 15.5, '#D94A5A']];
const PEARLS: [number, number][] = [[62, 32], [64.5, 35], [66, 38.5], [66.5, 42]];
const SPARKLES: [number, number, number][] = [[66, 14, 1], [12, 20, 0.7], [72, 42, 0.6], [8, 46, 0.55]];
const SPARKLE = 'M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z';

type Props = { size?: number; locked?: boolean; metal?: CupMetal; won?: string; boat?: boolean; treasure?: boolean; label?: string };

export function Trophy({ size = 1, locked = false, metal = 'gold', won, boat = true, treasure = false, label }: Props) {
  const m = METALS[metal];
  const style: CSSProperties = locked ? { filter: 'grayscale(1)', opacity: 0.4 } : {};
  const when = won ? dateParts(won) : null;
  const year = when ? String(when.year) : '';
  return (
    <svg className="trophy" viewBox="-2 -2 84 88" width={84 * size} height={88 * size} style={style} role="img"
      aria-label={label ?? (locked ? 'Fleet Admiral cup, not earned yet' : 'Fleet Admiral cup')}>
      {treasure && SPARKLES.map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d={SPARKLE} fill="#FFF6D6" stroke="#D9A43A" strokeWidth="0.9" strokeLinejoin="round" />
      ))}
      {/* handles */}
      <path d="M17 33 C5 33 5 51 21 52" fill="none" stroke={m.handle} strokeWidth="4" strokeLinecap="round" />
      <path d="M63 33 C75 33 75 51 59 52" fill="none" stroke={m.handle} strokeWidth="4" strokeLinecap="round" />
      {/* cup */}
      <path d="M15 30 H65 C65 50 56 62 40 63 C24 62 15 50 15 30 Z" fill={m.body} />
      <path d="M15 30 H65 C65 33 64.6 35.5 64 38 H16 C15.4 35.5 15 33 15 30 Z" fill={m.shade} />
      <path d="M22 41 C23 51 29 57 36 59" fill="none" stroke={m.shine} strokeWidth="2.5" strokeLinecap="round" />
      {/* the engraving: the month in italics, a little rule, the day */}
      {when && (
        <g fill={m.ink} fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" textAnchor="middle">
          <text x="40" y="45" fontSize="5.4" fontStyle="italic">{when.month}</text>
          <path d="M31 48.4 H38.4 M41.6 48.4 H49" stroke={m.ink} strokeWidth="0.45" />
          <circle cx="40" cy="48.4" r="0.6" />
          <text x="40" y="54.6" fontSize="6.6">{when.day}</text>
        </g>
      )}
      {/* the brim: water, or treasure heaped up */}
      <ellipse cx="40" cy="30" rx="25" ry="5" fill={m.handle} />
      {treasure ? (
        <g>
          {COINS.map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="3.6" ry="2.38" fill="#F2C75C" stroke="#B8862E" strokeWidth="0.6" />
              <ellipse cx={x} cy={y - 0.3} rx="1.98" ry="1.08" fill="none" stroke="#FBE3A0" strokeWidth="0.5" />
            </g>
          ))}
          {GEMS.map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M-3 0 L-1.6 -2.4 H1.6 L3 0 L0 3.2 Z" fill={c} />
              <path d="M-1.6 -2.4 L-0.6 0 L0 -2.4" fill="#FFFFFF" opacity="0.55" />
            </g>
          ))}
          {PEARLS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="#FBF6EC" stroke="#C9BFAE" strokeWidth="0.4" />)}
        </g>
      ) : (
        <>
          <ellipse cx="40" cy="30" rx="22.5" ry="3.6" fill="#8FB8C2" />
          <path d="M20 30.5 Q24 28.8 28 30.5 T36 30.5 T44 30.5 T52 30.5 T60 30.5" fill="none" stroke="#C9E0E4" strokeWidth="1.1" />
        </>
      )}
      {/* the paper boat, afloat (on top of the treasure, in year two) */}
      {boat && (
        <g transform={`translate(25 ${treasure ? -4 : 6}) scale(0.78)`}>
          <path d="M20 5 L28 20 H12 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="1" strokeLinejoin="round" />
          <line x1="20" y1="5" x2="20" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" />
          <path d="M4 20 H36 L30 28 H10 Z" fill="#F1E6CC" stroke="#3E4A47" strokeWidth="1" strokeLinejoin="round" />
        </g>
      )}
      {/* stem and foot, the year split across the base */}
      <path d="M36 62 H44 L45 70 H35 Z" fill={m.shade} />
      <rect x="25" y="70" width="30" height="5" rx="1.5" fill={m.body} />
      <rect x="21" y="75" width="38" height="7" rx="2" fill="#3E4A47" />
      <rect x="32" y="77.2" width="16" height="2.6" rx="1" fill={m.body} />
      {when && (
        <g fill={m.body} fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fontSize="4" textAnchor="middle">
          <text x="26.6" y="80.3">{year.slice(0, 2)}</text>
          <text x="53.4" y="80.3">{year.slice(2)}</text>
        </g>
      )}
    </svg>
  );
}
