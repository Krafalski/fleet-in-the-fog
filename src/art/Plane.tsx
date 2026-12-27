// The little biplane: its body (in any of the six ship colors) and a small icon of it for the plane setting.
import { useState } from 'react';

// The plane's main color is one of the six ship colors, picked at random each flight
// (Blue tug, Coral yacht, Green schooner, Purple junk, Red mailboat, Yellow fisher).
export const PLANE_COLORS = ['#2D5C9C', '#DE5B8C', '#24A158', '#7A4A9C', '#C93C2C', '#EBB12A'];

// A darker shade of the same color for the tail and lower wing.
export function darker(hex: string, by = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * by).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

// The biplane on its own, facing right (no banner). Drawn in the banner plane's 250x48 space, x 166 to 244.
// The cloth banner the biplane tows on a year-win day (screens/harbor-scene/YearWin.tsx), its words in the middle.
// Drawn in the plane's own space (viewBox -200 0 450 48): the banner on the left, its ropes to the plane's tail.
export function TowBanner({ text }: { text: string }) {
  return (
    <>
      <path d="M-196 10 Q-190 7 -184 10 L132 10 L132 38 L-184 38 Q-190 41 -196 38 Q-191 31 -196 24 Q-191 17 -196 10 Z"
        fill="#FFF8EC" stroke="#5B4A3A" strokeWidth="1.6" strokeLinejoin="round" />
      <text x="-32" y="30" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="700" fill="#A2412E">{text}</text>
      <path d="M132 11 L170 24 M132 37 L170 24" stroke="#5B4A3A" strokeWidth="1.2" fill="none" />
    </>
  );
}

export function PlaneBody({ main, dark }: { main: string; dark: string }) {
  return (
    <g className="flyover__plane">
      {/* tail */}
      <path d="M168 24 L172 12 L180 12 L184 22 Z" fill={dark} stroke="#5B4A3A" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M170 25 L186 25" stroke="#5B4A3A" strokeWidth="3" strokeLinecap="round" />
      {/* lower wing (behind the body) */}
      <rect x="196" y="31" width="30" height="5" rx="2.5" fill={dark} stroke="#5B4A3A" strokeWidth="1.4" />
      {/* body */}
      <path d="M172 22 Q186 17 214 18 Q232 18 236 25 Q232 32 214 32 Q186 31 172 26 Z" fill={main} stroke="#5B4A3A" strokeWidth="1.6" strokeLinejoin="round" />
      {/* cockpit and a cream stripe */}
      <path d="M204 18 Q207 12 214 12 Q218 12 219 18" fill="#CFE4EE" stroke="#5B4A3A" strokeWidth="1.3" />
      <path d="M186 24 L228 24" stroke="#FFF8EC" strokeWidth="2.2" strokeLinecap="round" />
      {/* wing struts and upper wing */}
      <path d="M200 31 L202 10 M222 31 L220 10" stroke="#5B4A3A" strokeWidth="1.4" />
      <rect x="194" y="6" width="34" height="5" rx="2.5" fill={main} stroke="#5B4A3A" strokeWidth="1.4" />
      {/* wheel */}
      <path d="M216 32 L218 39" stroke="#5B4A3A" strokeWidth="1.4" />
      <circle cx="218" cy="41" r="3.4" fill="#3A2E25" />
      {/* nose and spinning propeller */}
      <circle cx="236.5" cy="25" r="2.6" fill="#E6B54A" stroke="#5B4A3A" strokeWidth="1.2" />
      <ellipse className="flyover__prop" cx="240" cy="25" rx="1.6" ry="11" fill="#5B4A3A" opacity="0.55" />
    </g>
  );
}

// The plane alone, for the fleet screen's plane card. Its color is one of the ship colors, picked at random.
export function PlaneIcon({ size = 1 }: { size?: number }) {
  const [main] = useState(() => PLANE_COLORS[Math.floor(Math.random() * PLANE_COLORS.length)]);
  return (
    <svg viewBox="164 2 82 44" width={82 * size} height={44 * size} aria-hidden="true">
      <PlaneBody main={main} dark={darker(main)} />
    </svg>
  );
}
