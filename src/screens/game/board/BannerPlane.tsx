import { useState } from 'react';
import { PLANE_COLORS, darker, PlaneBody } from '../../../art/Plane';

// A little biplane that tows a "No match" banner across row 1 when the first guess finds nothing.
// It flies once, left to right, over the ships, then is gone. Purely decoration: it never blocks a tap.

export const BANNER_PLANE_MS = 4200;   // how long the flight takes, edge to edge
export const BANNER_PLANE_DELAY_MS = 500; // wait a moment so the row lands first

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

