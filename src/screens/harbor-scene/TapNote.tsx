// The little note a tap brings (useTapNotes): a name and one line, a tail pointing at the spot that was tapped. It
// opens above the spot (below it, near the top), and shifts inward near an edge, its tail still on the spot.
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { noteMs, type ShownNote } from './useTapNotes';

const EDGE = 12; // the least room between a note and the harbor's edge
const ROOM_ABOVE = 96; // a tap nearer the top than this opens the note below

// onReview: a note that leads into Training (the diver's) gets a button for it.
export function TapNote({ shown, onClose, onReview, onFleet }: { shown: ShownNote; onClose: () => void; onReview?: () => void; onFleet?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState<number | null>(null);
  const below = shown.y < ROOM_ABOVE;
  // Measure, then keep it inside the frame.
  useLayoutEffect(() => {
    const el = ref.current, frame = el?.parentElement;
    if (!el || !frame) return;
    const w = el.offsetWidth;
    setLeft(Math.min(Math.max(shown.x - w / 2, EDGE), frame.clientWidth - EDGE - w));
  }, [shown]);
  const style = {
    left: left ?? shown.x, top: shown.y, visibility: left === null ? 'hidden' : undefined,
    '--tail': `${shown.x - (left ?? shown.x)}px`, '--note-ms': `${noteMs(shown.note)}ms`,
  } as CSSProperties;
  return (
    // A tap on the note closes it sooner (it fades on its own; keyboards don't need to reach it). Read out as it opens.
    <div ref={ref} className={below ? 'tap-note is-below' : 'tap-note'} style={style} onClick={onClose} role="status">
      <strong>{shown.note.title}</strong>
      <span>{shown.note.line}</span>
      {shown.note.action === 'review' && onReview && (
        <button type="button" className="primary-btn tap-note__action" onClick={(e) => { e.stopPropagation(); onReview(); }}>Take a deep dive</button>
      )}
      {shown.note.action === 'fleet' && onFleet && (
        <button type="button" className="primary-btn tap-note__action" onClick={(e) => { e.stopPropagation(); onFleet(); }}>See your fleet</button>
      )}
    </div>
  );
}
