// The harbor's backdrop: sky, sun (or moon), the far and near water, the sandy bottom, and the land on the left
// (the cliff, the striped lighthouse, the seal's rock, the pier). Every number comes from the layout table
// (layout.ts); every color is a theme role (--scene-*, theme.css), so Light, Dusk and Storm come free.
import { useId } from 'react';
import type { Stage } from './layout';

// A gentle row of bumps along a line, for the near waterline.
function waves(w: number, y: number, step: number) {
  let d = `M0 ${y}`;
  for (let x = 0; x < w; x += step) d += ` Q${x + step / 2} ${y + ((x / step) % 2 === 0 ? -6 : 6)} ${x + step} ${y}`;
  return `${d} L${w} ${y + 14} L0 ${y + 14} Z`;
}

export function HarborBackdrop({ stage: s }: { stage: Stage }) {
  const id = useId().replace(/:/g, ''); // two scenes on one page (the preview) need their own gradient names
  const { cliff: c, rock: r, lighthouse: lh, pier: p } = s;
  const top = (n: number) => `${(n / s.h) * 100}%`;
  const beamY = lh.base - 143 * lh.scale; // the middle of the lamp
  return (
    <g className="backdrop">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sky-top" />
          <stop offset={top(s.horizon * 0.8)} className="sky-low" />
          <stop offset={top(s.horizon)} className="sky-horizon" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="water-far" />
          <stop offset={(s.near - s.horizon) / (s.h - s.horizon)} className="water-far" />
          <stop offset={(s.near - s.horizon + 20) / (s.h - s.horizon)} className="water-top" />
          <stop offset="0.6" className="water-mid" />
          <stop offset="1" className="water-deep" />
        </linearGradient>
        <linearGradient id={`${id}-fog`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="fog-clear" />
          <stop offset="0.6" className="fog" />
          <stop offset="1" className="fog-clear" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.3" className="glow" />
          <stop offset="1" className="glow-clear" />
        </radialGradient>
        <linearGradient id={`${id}-beam`}>
          <stop offset="0" className="beam" />
          <stop offset="1" className="beam-clear" />
        </linearGradient>
        <clipPath id={`${id}-tower`}><path d="M8 48 L36 48 L44 180 L0 180 Z" /></clipPath>
      </defs>

      <rect className="sky" width={s.w} height={s.horizon + 1} fill={`url(#${id}-sky)`} />
      <circle cx={s.sun.x} cy={s.sun.y} r={s.sun.r * 3} fill={`url(#${id}-glow)`} />
      <circle className="sun" cx={s.sun.x} cy={s.sun.y} r={s.sun.r} />
      <rect y={s.horizon} width={s.w} height={s.h - s.horizon} fill={`url(#${id}-water)`} />
      <rect y={s.horizon - 34} width={s.w} height={44} fill={`url(#${id}-fog)`} />
      <path className="sand"
        d={`M0 ${s.sand} Q${s.w * 0.28} ${s.sand - 22} ${s.w * 0.55} ${s.sand - 4} Q${s.w * 0.8} ${s.sand + 10} ${s.w} ${s.sand - 12} L${s.w} ${s.h} L0 ${s.h} Z`} />


      {/* The cliff, from the left edge, with grass on top. */}
      <path className="rock"
        d={`M-10 ${c.top + 4} L${c.right - 58} ${c.top} Q${c.right - 28} ${c.top + 2} ${c.right - 18} ${c.top + 26} L${c.right} ${s.near + 12} L-10 ${s.near + 12} Z`} />
      <path className="grass"
        d={`M-10 ${c.top + 4} L${c.right - 58} ${c.top} Q${c.right - 38} ${c.top + 1} ${c.right - 32} ${c.top + 10} L-10 ${c.top + 14} Z`} />

      {/* The lighthouse beam, from the lamp out over the water. Only where the theme lights it (a storm, faintly at dusk). */}
      <path d={`M${lh.x} ${beamY - 3} L${lh.beam.to} ${beamY - lh.beam.spread / 2} L${lh.beam.to} ${beamY + lh.beam.spread / 2} L${lh.x} ${beamY + 3} Z`}
        fill={`url(#${id}-beam)`} />
      {/* The lighthouse: red and white stripes. */}
      <g className="lighthouse" transform={`translate(${lh.x - 22 * lh.scale} ${lh.base - 180 * lh.scale}) scale(${lh.scale})`}>
        <path className="tower" d="M8 48 L36 48 L44 180 L0 180 Z" />
        <g clipPath={`url(#${id}-tower)`}>
          {[48, 92, 136].map((y) => <rect key={y} className="stripe" x={-5} y={y} width={60} height={22} />)}
        </g>
        <rect className="lantern" x={5} y={26} width={34} height={22} rx={2} />
        <rect className="lamp" x={10} y={29} width={24} height={16} rx={2} />
        <path className="stripe" d="M2 26 L22 8 L42 26 Z" />
      </g>

      {/* The seal's rock: lower, in front of the cliff, standing in the water. */}
      <path className="rock-front"
        d={`M${r.left} ${s.near + 12} Q${r.left + 14} ${r.top + 12} ${r.left + 70} ${r.top + 4} Q${r.left + 130} ${r.top} ${r.right - 18} ${r.top + 26} Q${r.right - 6} ${r.top + 40} ${r.right} ${s.near + 12} Z`} />

      {/* The stone steps: a flight up from the pier's end along the rock, then another up to the lighthouse door. */}
      <g className="steps">
        {s.steps.flights.flatMap(({ from, to, n }, f) => Array.from({ length: n }, (_, i) => {
          const x = from[0] + ((to[0] - from[0]) * i) / (n - 1);
          const y = from[1] + ((to[1] - from[1]) * i) / (n - 1);
          return <rect key={`${f}-${i}`} x={x - 7} y={y - 3} width={14} height={5} rx={1} />;
        }))}
      </g>
      <path className="door" d={`M${s.steps.door.x - 5} ${s.steps.door.y} V${s.steps.door.y - 10} A5 5 0 0 1 ${s.steps.door.x + 5} ${s.steps.door.y - 10} V${s.steps.door.y} Z`} />

      {/* The near waterline, over the feet of the cliff, the rock and the pier posts, so they stand in the water. */}
      <path className="wave" d={waves(s.w, s.near, 40)} />
      {/* The pier (one group, so the whale can knock it askew), on top of the waterline so its posts run unbroken
          from the deck down into the water. */}
      <g className="pier">
        {p.posts.map((x) => <rect key={x} className="wood" x={x} y={s.near - 2} width={6} height={36} />)}
        <rect className="wood" x={p.x} y={s.near - 6} width={p.w} height={7} />
        {/* The ladder down from the deck into the water, beside the boat: in front of the deck, so it's a lighter wood
            and each rung casts a little shadow (harbor-scene.css). */}
        {[-6, 2, 10, 18].map((dy) => <rect key={dy} className="rung-shadow" x={p.ladder} y={s.near + dy + 1.6} width={12} height={1.2} />)}
        <g className="ladder">
          <rect x={p.ladder} y={s.near - 12} width={2} height={34} />
          <rect x={p.ladder + 10} y={s.near - 12} width={2} height={34} />
          {[-6, 2, 10, 18].map((dy) => <rect key={dy} x={p.ladder} y={s.near + dy} width={12} height={1.6} />)}
        </g>
      </g>
    </g>
  );
}
