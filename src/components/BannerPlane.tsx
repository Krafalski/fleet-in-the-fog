import { useState } from 'react';

// A little biplane that tows a "No match" banner across row 1 when the first guess finds nothing.
// It flies once, left to right, over the ships, then is gone. Purely decoration: it never blocks a tap.

export const BANNER_PLANE_MS = 4200;   // how long the flight takes, edge to edge
export const BANNER_PLANE_DELAY_MS = 500; // wait a moment so the row lands first

// The plane's main color is one of the six ship colors, picked at random each flight
// (Blue tug, Coral yacht, Green schooner, Purple junk, Red mailboat, Yellow fisher).
export const PLANE_COLORS = ['#2D5C9C', '#DE5B8C', '#24A158', '#7A4A9C', '#C93C2C', '#EBB12A'];

// A darker shade of the same color for the tail and lower wing.
function darker(hex: string, by = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * by).toString(16).padStart(2, '0');
  return `#${c((n >> 16) & 255)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

export function BannerPlane({ onDone }: { onDone?: () => void }) {
  const [main] = useState(() => PLANE_COLORS[Math.floor(Math.random() * PLANE_COLORS.length)]);
  const dark = darker(main);
  return (
    <div className="flyover" aria-hidden="true">
      <div
        className="flyover__craft"
        style={{ animationDuration: `${BANNER_PLANE_MS}ms`, animationDelay: `${BANNER_PLANE_DELAY_MS}ms` }}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone?.(); }}
      >
        <svg viewBox="0 0 250 48" height="100%" role="img">
          {/* The banner, rippling a little at the trailing end */}
          <g className="flyover__banner">
            <path d="M4 10 Q10 7 16 10 L132 10 L132 38 L16 38 Q10 41 4 38 Q9 31 4 24 Q9 17 4 10 Z"
              fill="#FFF8EC" stroke="#5B4A3A" strokeWidth="1.6" strokeLinejoin="round" />
            <text x="72" y="30" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="18" fontWeight="600" fill="#A2412E">No match</text>
          </g>
          {/* Tow lines from the banner to the plane's tail */}
          <path d="M132 11 L170 24 M132 37 L170 24" stroke="#5B4A3A" strokeWidth="1.2" fill="none" />
          <PlaneBody main={main} dark={dark} />
        </svg>
      </div>
    </div>
  );
}

// The biplane on its own, facing right (no banner). Drawn in the banner plane's 250x48 space, x 166 to 244.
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
