// Training's visitors in the harbor (docs/TRAINING-PLAN.md): the orca, who takes turns with the day's animal on its
// path, and the diver peeking from her rock by the lighthouse, the way into Training.
import type { CSSProperties } from 'react';
import { OrcaDrawing, OrcaFin } from '../../art/Orca';
import { DiverBehind, DiverRock } from '../../art/Diver';
import type { AnimalPlace, Stage } from './layout';

// The orca: she takes turns with the day's animal (styles/animations.css: harborSwimTurn), her turn first. On her turn
// she swims across and, halfway over, leaps up out of the water into the sky, a splash where she leaves the water and
// another where she comes back in; she's drawn in front of the boats, since she's close. On the animal's turn only her
// fin shows (HarborOrcaFin), out on the far water, behind the pier boat. The leap reaches above the horizon whatever
// her lane, so its height comes from the stage.
export function HarborOrca({ place, stage }: { place: AnimalPlace; stage: Pick<Stage, 'w' | 'horizon' | 'near'> }) {
  const { at, swim, facing, members } = place;
  const size = members[0].size;
  const height = 32 * size; // the drawing is 40 × 32
  const style = swim && ({
    '--from': `${swim.from}px`, '--to': `${swim.to}px`, '--seconds': `${swim.seconds}s`,
    '--rest': `${swim.from + (swim.to - swim.from) * 0.6}px`,
    '--leap': `${-(at.y - stage.horizon + height * 0.7)}px`,
  } as CSSProperties);
  // Where she is along her swim at a moment of her turn (0 to 1), for the splashes, which stay where they landed.
  const xAt = (share: number) => (swim ? at.x + swim.from + (swim.to - swim.from) * share : at.x) + 20 * size;
  const splashY = stage.near; // where the far water meets the near water
  const cycle = swim ? { '--cycle': `${swim.seconds * 2}s` } as CSSProperties : undefined;
  return (
    <g className="orca">
      <g transform={`translate(${at.x} ${at.y})`}>
        <g className="swim is-turn is-first" style={style}>
          <g className="move">
            {/* The leap sits inside the turn to face left, so she always goes nose up, then nose down. */}
            {facing === 'left'
              ? <g transform={`translate(${40 * size} 0) scale(-1 1)`}><g className="orca__leap" style={style}><OrcaDrawing size={size} /></g></g>
              : <g className="orca__leap" style={style}><OrcaDrawing size={size} /></g>}
          </g>
        </g>
      </g>
      {swim && (
        <>
          <Splash className="orca__splash is-out" x={xAt(0.43)} y={splashY} size={size} style={cycle} />
          <Splash className="orca__splash is-in" x={xAt(0.58)} y={splashY} size={size} style={cycle} />
        </>
      )}
    </g>
  );
}

// Her fin on the animal's turn: zipping back and forth along the far water with a little wake (the same round as
// HarborOrca, so it shows only while she's away).
export function HarborOrcaFin({ place, stage }: { place: AnimalPlace; stage: Pick<Stage, 'w' | 'near'> }) {
  const { swim, members } = place;
  if (!swim) return null;
  const size = members[0].size;
  const fin = { '--zip-a': `${stage.w * 0.32}px`, '--zip-b': `${stage.w * 0.72}px`, '--cycle': `${swim.seconds * 2}s` } as CSSProperties;
  return (
    <g className="orca orca--fin" transform={`translate(0 ${stage.near + 14})`}>
      <g className="orca__zip" style={fin}>
        <path d="M-12 1 Q-4 -3 4 1" className="orca__wake" />
        <g transform={`scale(${size * 0.7}) translate(-21 -12)`}><OrcaFin /></g>
      </g>
    </g>
  );
}

// A splash: three drops and a ring on the water.
function Splash({ className, x, y, size, style }: { className: string; x: number; y: number; size: number; style?: CSSProperties }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 3})`}>
      <g className={className} style={style}>
        <rect x="-3" y="-20" width="6" height="16" rx="3" transform="rotate(-30 0 -4) translate(-9 0)" />
        <rect x="-3" y="-24" width="6" height="20" rx="3" />
        <rect x="-3" y="-20" width="6" height="16" rx="3" transform="rotate(30 0 -4) translate(9 0)" />
        <path className="orca__ring" d="M-22 2 Q0 -6 22 2" />
      </g>
    </g>
  );
}

// The diver: her helmet and waving arm behind the rock, the rock and her resting glove in front.
export function HarborDiver({ spot }: { spot: { x: number; y: number; size: number } }) {
  return (
    <g className="diver" transform={`translate(${spot.x} ${spot.y}) scale(${spot.size})`}>
      <DiverBehind />
      <DiverRock />
    </g>
  );
}
