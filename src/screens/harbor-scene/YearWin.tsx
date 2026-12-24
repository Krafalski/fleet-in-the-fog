// The year's cup and the biplane (rules/harbor.ts: HarborCup; Karo, Dec 24). On a year-win day the cup bursts up out
// of the water with a splash and sparkles, and the biplane crosses right under the sun towing the banner, in front of
// everything. After that the cup rests on the sand, water only (a paper boat there would look sunk).
// Where they go: layout.ts (YEAR). How they move: styles/animations.css (the year win).
import type { CSSProperties } from 'react';
import { Trophy } from '../../art/Trophy';
import { PLANE_COLORS, PlaneBody, darker } from '../../art/Plane';
import type { HarborCup } from '../../rules/harbor';
import type { YearPlaces } from './layout';

const SPARKLE = 'M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z';

// rising: the year-win moment (bursting up); otherwise resting on the sand. onTap: the cup toggles the scenes.
export function YearCup({ cup, places, rising, onTap }: { cup: HarborCup; places: YearPlaces; rising: boolean; onTap?: () => void }) {
  const spot = rising ? places.rise : places.rest;
  const cupArt = <Trophy metal={cup.metal} won={cup.won} boat={false} treasure={cup.year === 2} size={spot.size} label="" />;
  const w = 84 * spot.size, h = 88 * spot.size;
  return (
    <g className={rising ? 'year-cup is-rising' : 'year-cup'} transform={`translate(${spot.x} ${spot.y})`} onClick={onTap}>
      {rising ? (
        <>
          {/* the splash, at the waterline under the cup */}
          <g className="year-splash" transform={`translate(${w / 2} ${h * 0.86})`}>
            <ellipse className="year-splash__ring" rx={w * 0.55} ry={w * 0.08} />
            <ellipse className="year-splash__ring is-late" rx={w * 0.55} ry={w * 0.08} />
            {[-1, -0.5, 0.5, 1].map((d) => (
              <path key={d} className="year-splash__arc" d={`M${d * w * 0.18} 0 Q${d * w * 0.3} ${-h * 0.45} ${d * w * 0.42} ${-h * 0.2}`} />
            ))}
            {[[-0.6, -0.5], [-0.35, -0.75], [0.35, -0.75], [0.6, -0.5]].map(([dx, dy], i) => (
              <circle key={i} className="year-splash__drop" cx={dx * w} cy={dy * h * 0.6} r={w * 0.025} />
            ))}
          </g>
          <g className="year-cup__body">{cupArt}</g>
          {[[-0.1, 0.05, 1.3], [1.08, 0.12, 1.1], [0.5, -0.1, 0.9]].map(([dx, dy, k], i) => (
            <path key={i} className="year-cup__sparkle" style={{ '--i': i } as CSSProperties}
              transform={`translate(${dx * w} ${dy * h}) scale(${k * spot.size})`} d={SPARKLE} />
          ))}
        </>
      ) : (
        <g transform={`rotate(${places.rest.tilt} ${w / 2} ${h})`}>{cupArt}</g>
      )}
    </g>
  );
}

// The biplane towing the year's banner, right under the sun, left to right, over and over.
export function YearPlane({ places, banner, stageW }: { places: YearPlaces; banner: string; stageW: number }) {
  const k = places.plane.size;
  const width = 450 * k;
  const main = PLANE_COLORS[0];
  return (
    <g className="year-plane" transform={`translate(0 ${places.plane.y})`}>
      <g className="year-plane__fly" style={{ '--from': `${-width}px`, '--to': `${stageW + 10}px`, '--seconds': `${places.plane.seconds}s` } as CSSProperties}>
        <svg viewBox="-200 0 450 48" width={width} height={48 * k} overflow="visible">
          <path d="M-196 10 Q-190 7 -184 10 L132 10 L132 38 L-184 38 Q-190 41 -196 38 Q-191 31 -196 24 Q-191 17 -196 10 Z"
            fill="#FFF8EC" stroke="#5B4A3A" strokeWidth="1.6" strokeLinejoin="round" />
          <text x="-32" y="30" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="700" fill="#A2412E">{banner}</text>
          <path d="M132 11 L170 24 M132 37 L170 24" stroke="#5B4A3A" strokeWidth="1.2" fill="none" />
          <PlaneBody main={main} dark={darker(main)} />
        </svg>
      </g>
    </g>
  );
}
