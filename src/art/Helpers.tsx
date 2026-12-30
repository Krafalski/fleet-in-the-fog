// Training's helpers (docs/mockups/training-helper-characters.html): the harbor pilot, a robot head in a navy cap
// (Knuth); the ferry captain, a buoy in a white cap (Steady); the mapmaker, a toaster in an explorer's hat (Explorer).
// Each has a thin rim (--helper-rim: dark blue on light cards, pale on dark ones) so it stands out on every background.
// Each carries a little color from their treasures (docs/mockups/helper-cues.html): Knuth's light is his clam's purple
// and his ears his coral's steel; Steady's cap band is his pearl's pink (his red is his coral's); Explorer's hat is his
// coral's teal.
// Their light (antenna, lamp, toast) blinks while they think (.is-thinking, in the review's CSS).
import type { ReactElement } from 'react';
import type { Helper } from '../rules/review';

const RIM = { stroke: 'var(--helper-rim)', strokeWidth: 2.5 };
const EYES = '#2D3A4A';

function Face({ y = 0, eyes = EYES }: { y?: number; eyes?: string }) {
  return (
    <>
      <circle cx="-8" cy={y} r="3" fill={eyes} /><circle cx="8" cy={y} r="3" fill={eyes} />
      <path d={`M-6 ${y + 8} Q0 ${y + 12} 6 ${y + 8}`} stroke={eyes} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="-13" cy={y + 6} r="2.6" fill="#F2A7A0" opacity=".7" /><circle cx="13" cy={y + 6} r="2.6" fill="#F2A7A0" opacity=".7" />
    </>
  );
}

function Pilot() {
  return (
    <>
      <line x1="0" y1="-30" x2="0" y2="-46" {...RIM} />
      <circle className="helper-art__light" cx="0" cy="-48" r="4.5" fill="#B9A3DA" {...RIM} />
      <rect x="-29" y="-14" width="6" height="12" rx="2" fill="#A9B6BB" {...RIM} /><rect x="23" y="-14" width="6" height="12" rx="2" fill="#A9B6BB" {...RIM} />
      <rect x="-24" y="-30" width="48" height="44" rx="12" fill="#B9CCDA" {...RIM} />
      <rect x="-18" y="-22" width="36" height="28" rx="8" fill="#EEF5F8" />
      <Face y={-12} />
      <g transform="translate(-9 -29) scale(.62)">
        <path d="M-22 -2 Q0 -22 22 -2 Z" fill="#2E4A6B" /><rect x="-26" y="-4" width="52" height="6" rx="3" fill="#1F3550" />
        <circle cx="0" cy="-10" r="3.5" fill="#E2B65A" />
      </g>
    </>
  );
}

function FerryCaptain() {
  return (
    <>
      <rect x="9" y="-40" width="7" height="10" rx="2" fill="#3D5A80" {...RIM} />
      <circle className="helper-art__light" cx="12.5" cy="-43" r="4.5" fill="#E2B65A" {...RIM} />
      <path d="M-18 -30 L18 -30 L24 10 L-24 10 Z" fill="#D9534F" {...RIM} strokeLinejoin="round" />
      <path d="M-20.6 -12 L20.6 -12 L22.1 -2 L-22.1 -2 Z" fill="#FFFFFF" />
      <path d="M-18 -30 L18 -30 L24 10 L-24 10 Z" fill="none" {...RIM} strokeLinejoin="round" />
      <Face y={-20} eyes="#2D1E1E" />
      <path d="M-30 13 Q-15 7 0 13 Q15 19 30 13" stroke="#6FA3BE" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g transform="translate(-6 -30) scale(.6)">
        <path d="M-20 -2 Q-22 -20 0 -20 Q22 -20 20 -2 Z" fill="#FFFFFF" {...RIM} strokeWidth={2} />
        <rect x="-21" y="-6" width="42" height="5" fill="#EFA3B6" />
        <path d="M-22 -1 Q0 6 22 -1 L18 2 Q0 8 -18 2 Z" fill="#1F2A2A" />
        <path d="M-5 -13 h10" stroke="#E2B65A" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  );
}

function Mapmaker() {
  return (
    <>
      <rect className="helper-art__light" x="-12" y="-36" width="10" height="16" rx="3" fill="#E7C08A" {...RIM} />
      <rect className="helper-art__light" x="3" y="-31" width="10" height="11" rx="3" fill="#E7C08A" {...RIM} />
      <rect x="26" y="-8" width="6" height="4" rx="2" fill="#6E89A8" />
      <rect x="-22" y="14" width="8" height="4" rx="2" fill="#6E89A8" /><rect x="14" y="14" width="8" height="4" rx="2" fill="#6E89A8" />
      <rect x="-26" y="-24" width="52" height="38" rx="12" fill="#C7D6E0" {...RIM} />
      <Face y={-6} />
      <g transform="translate(-16 -24) scale(.62)">
        <ellipse cx="0" cy="-2" rx="27" ry="5" fill="#3F8E7C" /><path d="M-17 -2 Q-17 -24 0 -24 Q17 -24 17 -2 Z" fill="#5DB3A0" />
        <rect x="-17" y="-8" width="34" height="4" fill="#2E6E62" />
      </g>
    </>
  );
}

const ART: Record<Helper, () => ReactElement> = { knuth: Pilot, steady: FerryCaptain, explorer: Mapmaker };

export function HelperArt({ helper, size = 40, thinking = false }: { helper: Helper; size?: number; thinking?: boolean }) {
  const Art = ART[helper];
  return (
    <svg className={thinking ? 'helper-art is-thinking' : 'helper-art'} width={size} height={size} viewBox="-38 -58 76 84" aria-hidden="true">
      <Art />
    </svg>
  );
}
