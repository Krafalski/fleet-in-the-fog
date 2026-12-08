// One spot in a row of water. The water itself is drawn once per row, in Board.tsx.
import type { CSSProperties, KeyboardEvent } from 'react';
import { Boat } from '../../../art/Boat';
import { Spyglass } from '../../../art/Spyglass';
import { NOTE_LABEL, NoteFlag } from '../../../art/NoteFlag';
import { SHIP_KINDS, SHIP_NAMES } from '../../../rules/ships';
import type { Ship } from '../../../model/ids';
import type { NoteFlag as Flag } from '../../../model/game';

type Props = {
  ship: Ship | null;
  index: number;       // position in the row; staggers the bobbing so ships do not move in step
  boatSize: number;
  label: string;       // read by screen readers, e.g. "Row 2, spot 3"
  next?: boolean;      // the next ship picked lands here
  onTap?: () => void;  // only the current row is tappable
  locked?: boolean;    // a spyglass ship: stays in this spot for the rest of the game
  drag?: { x: number; y: number } | null; // this ship is being dragged: how far it has moved
  dropTarget?: boolean; // a dragged ship would land here
  note?: Flag;          // the player's own note flag on a finished row
  movable?: boolean;    // current row: ships can be dragged (stops the page scrolling under a finger)
};

export function WaveSlot({ ship, index, boatSize, label, next = false, onTap, locked = false, drag = null, dropTarget = false, note, movable = false }: Props) {
  const shipName = ship === null ? 'empty' : SHIP_NAMES[SHIP_KINDS[ship]];
  const fullLabel = `${label}, ${shipName}${locked ? ', spotted by the Spyglass, locked' : ''}${note ? `, ${NOTE_LABEL[note]}` : ''}${next ? ', next ship goes here' : ''}`;
  const className = `slot${next ? ' slot--next' : ''}${locked ? ' slot--locked' : ''}${drag ? ' slot--dragging' : ''}${dropTarget ? ' slot--drop' : ''}${movable && onTap && ship !== null && !locked ? ' slot--movable' : ''}${!movable && onTap ? ' slot--notable' : ''}`;
  const style = { '--i': index } as CSSProperties;

  // `key` makes React treat a different ship as a new element, so it sails in again.
  const inside = ship !== null && (
    <span key={ship} className="slot__boat" style={drag ? { transform: `translate(${drag.x}px, ${drag.y}px) scale(1.12)` } : undefined}>
      {/* The player's note flag; `key` makes it rise again when it changes */}
      {note && <span key={note} className="note-flag"><NoteFlag kind={note} /></span>}
      <span className="slot__bob" style={style}>
        <Boat kind={SHIP_KINDS[ship]} size={boatSize} />
      </span>
      {locked && <span className="slot__spyglass"><Spyglass size={0.42} /></span>}
    </span>
  );

  // Always the same element (a div), tappable or not. Swapping a <button> for a <div> when the game ends made
  // React rebuild every ship, so they all sailed in again, which looked like the page reloading before the win.
  const tappable = !!onTap && !locked;
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap?.(); } };
  return (
    <div
      className={className}
      data-slot={index}
      aria-label={fullLabel}
      {...(tappable ? { role: 'button', tabIndex: 0, onClick: onTap, onKeyDown } : { role: 'img' })}
    >{inside}</div>
  );
}
