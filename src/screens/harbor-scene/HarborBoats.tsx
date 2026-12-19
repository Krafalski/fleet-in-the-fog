// The boats in the harbor: today's fleet on the far water (facing left: they turned for home when the code was
// cracked), the next boat as a gray ghost in the fog, and the newest boat at the pier. Spots: layout.ts (BOATS).
import type { CSSProperties } from 'react';
import { Boat, type BoatKind } from '../../art/Boat';
import { SHIP_KINDS } from '../../rules/ships';
import { BOAT_WATERLINE, type BoatSpot, type WhalePush } from './layout';
import type { BoatLook } from '../../model/fleet';
import type { Ship } from '../../model/ids';

type One = {
  kind: BoatKind; look?: BoatLook; spot: BoatSpot; facing?: 'left' | 'right'; className: string;
  from?: number; // sailing in: how far off to the right it starts (styles/animations.css, the harbor scene)
  shove?: WhalePush; // where the whale pushes it, on a whale day
};

// One boat on its spot, its hull in the water. Facing left: the drawing is mirrored in place.
// The outer group places it; the inner one (.move) is what the animations move, so the two never fight.
export function PlacedBoat({ kind, look, spot: { x, y, size }, facing = 'right', className, from, shove }: One) {
  const top = y - BOAT_WATERLINE * size;
  const at = facing === 'left' ? `translate(${x + 40 * size} ${top}) scale(-1 1)` : `translate(${x} ${top})`;
  return (
    <g className={className} transform={at}>
      {/* .shove: the whale's push (in the boat's own direction, so a left-facing ship's push is mirrored back). */}
      <g className="shove" style={shove ? ({ '--wx': `${facing === 'left' ? -shove.dx : shove.dx}px`, '--wy': `${shove.dy}px`, '--wr': `${facing === 'left' ? -shove.r : shove.r}deg` } as CSSProperties) : undefined}>
        <g className="move" style={from === undefined ? undefined : ({ '--from': `${from}px` } as CSSProperties)}>
          <Boat kind={kind} look={look} size={size} />
        </g>
      </g>
    </g>
  );
}

export function HarborFleet({ fleet, spots, shoves }: { fleet: Ship[]; spots: BoatSpot[]; shoves?: WhalePush[] }) {
  return (
    <g className="fleet">
      {fleet.slice(0, spots.length).map((ship, i) => (
        <PlacedBoat key={i} kind={SHIP_KINDS[ship]} spot={spots[i]} facing="left" className="fleet-ship" shove={shoves?.[i]} />
      ))}
    </g>
  );
}
