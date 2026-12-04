// The guess rows: logged rows, the current row, and the empty rows still to come.
// Each row is one strip of water with the ships floating in it.
// Scrolls when there are more rows than fit, and keeps the current row in view.
import { useEffect, useRef, useState } from 'react';
import { FLAG_TAP } from '../config';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { MODES } from '../game/game';
import type { Feedback, Spot } from '../game/game';
import { boardRows, tryOfRow } from '../game/reducer';
import type { GameState } from '../game/reducer';
import { WaveSlot } from './WaveSlot';
import { BannerPlane } from './BannerPlane';
import { notePlaneFlight, planeMayFly } from '../api';
import type { PlaneBoard } from '../api';

// When the game ends, the finished board holds still this long so you can see it, then the ships leave.
export const END_HOLD_MS = 2500;

type Props = {
  state: GameState; boatSize: number; onTapSlot: (slot: number) => void;
  onMoveShip?: (from: number, to: number) => void; // drag a ship to another spot in the current row
  onNote?: (row: number, spot: number) => void;    // tap a ship in a finished row: next note flag
  practice?: boolean; // for counting the No match plane per board
  lastRow?: 'won' | 'lost' | 'playing'; // set for a moment when the game ends, to light up the final row
  onClearRow?: () => void; // the little ✕ on the row you're building: take its ships off
};

export function Board({ state, boatSize, onTapSlot, onMoveShip, onNote, lastRow, onClearRow, practice }: Props) {
  const { slots } = MODES[state.mode];
  const planeBoard: PlaneBoard = `${practice ? 'practice-' : ''}${state.perSpot ? 'bay' : 'sea'}`;
  const maxGuesses = boardRows(state);
  const tries = state.tries ?? [];
  const latestTry = tries.length;
  const baseRows = MODES[state.mode].maxGuesses;
  const currentRow = state.status === 'playing' ? state.guesses.length : -1;
  const newestRow = state.guesses.length - 1;
  const currentRef = useRef<HTMLDivElement | null>(null);
  // Rows that go away (Practice Bay switching back to "Under each ship") fade out first instead of vanishing.
  const [shownRows, setShownRows] = useState(maxGuesses);
  useEffect(() => {
    if (maxGuesses >= shownRows) { setShownRows(maxGuesses); return; }
    const timer = window.setTimeout(() => setShownRows(maxGuesses), 300);
    return () => window.clearTimeout(timer);
  }, [maxGuesses]);

  // No match on the very first guess: a little plane tows a "No match" banner across row 1 (the first 3 times only, see PLANE_FLIGHTS in api.ts).
  // Only when the guess is logged right now (not when an old game is reopened).
  const [plane, setPlane] = useState(false);
  const prevGuesses = useRef(state.guesses.length);
  useEffect(() => {
    const before = prevGuesses.current;
    prevGuesses.current = state.guesses.length;
    const first = state.feedback[0];
    if (before === 0 && state.guesses.length === 1 && first && first.exact + first.near === 0 && planeMayFly(planeBoard)) { notePlaneFlight(planeBoard); setPlane(true); }
    if (state.guesses.length === 0) setPlane(false);
  }, [state.guesses.length]);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentRow]);

  // ---------- dragging a ship to another spot in the current row ----------
  // Press on a ship and move more than a few pixels: it follows your finger, and lands (swapping) where you let go.
  // A press that barely moves is still a tap.
  const press = useRef<{ from: number; x: number; y: number; id: number; moved: boolean } | null>(null);
  const skipClick = useRef(false); // a drag ends with a click; this stops it counting as a tap
  const [drag, setDrag] = useState<{ from: number; x: number; y: number; over: number | null } | null>(null);
  const slotAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('.row--current [data-slot]');
    return el ? Number(el.getAttribute('data-slot')) : null;
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    const slotEl = (e.target as Element).closest('[data-slot]');
    if (!slotEl || !onMoveShip) return;
    const from = Number(slotEl.getAttribute('data-slot'));
    if (state.current[from] === null || state.locked?.[from] != null) return;
    press.current = { from, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < 8) return;
    if (!p.moved) { p.moved = true; (e.currentTarget as Element).setPointerCapture(e.pointerId); }
    setDrag({ from: p.from, x: dx, y: dy, over: slotAt(e.clientX, e.clientY) });
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p || !p.moved) return;
    skipClick.current = true;
    window.setTimeout(() => { skipClick.current = false; }, 0);
    const to = slotAt(e.clientX, e.clientY);
    setDrag(null);
    if (to !== null && to !== p.from && onMoveShip) onMoveShip(p.from, to);
  };
  const onPointerCancel = () => { press.current = null; setDrag(null); };

  // ---------- note flags on finished rows ----------
  // One tap moves to the next flag; with FLAG_TAP 'double' it takes a quick double tap (stray taps do nothing).
  const lastNoteTap = useRef<{ key: string; at: number } | null>(null);
  const noteTap = (row: number, spot: number) => {
    if (!onNote) return;
    if (FLAG_TAP === 'single') return onNote(row, spot);
    const key = `${row}:${spot}`;
    const now = Date.now();
    if (lastNoteTap.current?.key === key && now - lastNoteTap.current.at < 400) {
      lastNoteTap.current = null;
      onNote(row, spot);
    } else {
      lastNoteTap.current = { key, at: now };
    }
  };

  // A logged row shows marks under each ship when the mode asks for it and the row was scored that way.
  const perSpotRow = (r: number) => state.perSpot && r < state.guesses.length && !!state.feedback[r]?.spots;

  const rows = [];
  for (let r = 0; r < Math.max(maxGuesses, shownRows); r++) {
    const leaving = r >= maxGuesses;
    const isPast = r < state.guesses.length;
    const isCurrent = r === currentRow;
    const ships = isPast ? state.guesses[r] : isCurrent ? state.current : new Array(slots).fill(null);
    const tone = isCurrent ? 'current' : isPast ? 'past' : 'empty';
    // The spot the next ship will land in: the one the player chose, or the first empty one.
    const nextSpot = isCurrent ? state.cursor ?? state.current.indexOf(null) : -1;
    // Keep trying: a line where each new try starts; rows from earlier tries are greyed (see app.css).
    const tryIndex = tries.indexOf(r);
    if (tryIndex !== -1) rows.push(<div key={`try-${r}`} className="try-divider" role="separator"><span>Try {tryIndex + 2}</span></div>);
    const earlier = latestTry > 0 && tryOfRow(state, r) < latestTry;
    rows.push(
      <div key={r} ref={isCurrent ? currentRef : null} style={{ ['--row' as string]: r }} className={`row${r >= baseRows && !tries.length ? ' row--extra' : ''}${earlier ? ' row--earlier' : ''}${leaving ? ' row--leaving' : ''}${isCurrent ? ' row--current' : ''}${lastRow && r === newestRow ? ` row--${lastRow === 'won' ? 'found' : 'missed'}` : ''}`}>
        {/* On the row you're building, once it has a ship, its number becomes a little ✕ that clears the row. */}
        {isCurrent && onClearRow && state.current.some((ship) => ship !== null)
          ? <button type="button" className="row__clear" onClick={onClearRow} aria-label={`Clear row ${r + 1}`} title="Clear row"><svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
          : <span className="row__num">{r + 1}</span>}
        <div className="row__slots">
          <div
            className={`sea sea--${tone}`}
            {...(isCurrent ? { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } : {})}
          >
            <Water slots={slots} layer="back" />
            {ships.map((ship, i) => (
              <WaveSlot
                key={i}
                ship={ship}
                index={i}
                boatSize={boatSize}
                label={`Row ${r + 1}, spot ${i + 1}`}
                next={i === nextSpot}
                onTap={isCurrent ? () => { if (!skipClick.current) onTapSlot(i); } : isPast && onNote && state.status === 'playing' ? () => noteTap(r, i) : undefined}
                note={isPast ? state.notes?.[`${r}:${i}`] : undefined}
                movable={isCurrent}
                locked={isCurrent && state.locked?.[i] != null}
                drag={isCurrent && drag?.from === i ? drag : null}
                dropTarget={isCurrent && drag !== null && drag.over === i && drag.from !== i}
              />
            ))}
            <Water slots={slots} layer="front" />
            {perSpotRow(r) && <SpotMarks spots={state.feedback[r].spots!} reveal={r === newestRow} />}
          </div>
        </div>
        {/* With marks under each ship, the end of the row stays empty (older saved rows without marks still show totals). */}
        {state.perSpot && !(isPast && !state.feedback[r]?.spots)
          ? <div className="pegs pegs--none" aria-hidden="true" />
          : <Pegs feedback={isPast ? state.feedback[r] : null} slots={slots} reveal={r === newestRow} />}
        {r === 0 && plane && <BannerPlane onDone={() => setPlane(false)} />}
      </div>,
    );
  }
  // The end of the game: on a win the fleet turns and sails home (left, toward the harbor); on a loss it shrinks into the fog.
  const ending = lastRow ? (lastRow === 'won' ? ' board--sail' : ' board--sink') : '';
  return <div className={`board${state.perSpot ? ' board--per-spot' : ''}${ending}`} style={{ ['--end-hold' as string]: `${END_HOLD_MS}ms` } as CSSProperties}>{rows}</div>;
}

// One layer of water running the whole width of a row. The back layer sits behind the ships,
// the front layer in front of them, so the ships look like they are in the water.
function Water({ slots, layer }: { slots: number; layer: 'back' | 'front' }) {
  const width = slots * 52;
  const height = layer === 'back' ? 44 : 8;
  const y = layer === 'back' ? 32 : 4;         // where the surface sits
  const step = layer === 'back' ? 26 : 13;     // half a wave
  const lift = layer === 'back' ? 2.5 : -1.5;  // how far the first half-wave bends
  let path = `M0 ${y} Q ${step / 2} ${y + lift} ${step} ${y}`;
  for (let x = step * 2; x <= width; x += step) path += ` T ${x} ${y}`; // T repeats the bend, flipped each time
  path += ` V${height} H0 Z`;
  return (
    <svg className={`sea__${layer}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

// Marks under each ship, in the same order as the ships: black anchor = right ship, right spot.
// White anchor = right ship, wrong spot. Nothing = not in the fleet.
// They sit on the water, lined up with the spots, and drop in one at a time.
function SpotMarks({ spots, reveal }: { spots: Spot[]; reveal: boolean }) {
  const words = { exact: 'right spot', near: 'wrong spot', miss: 'no match' };
  return (
    <div className="spot-marks" role="img" aria-label={spots.map((s, i) => `spot ${i + 1} ${words[s]}`).join(', ')}>
      {spots.map((s, i) => (
        <span key={i} className="spot-marks__cell">
          {s !== 'miss' && (
            <span className={`spot-anchor${reveal ? ' spot-anchor--reveal' : ''}`} style={{ '--i': i } as CSSProperties}>
              <AnchorMark kind={s} size={22} />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

// The anchor from the icon set, drawn twice: a thick outline underneath so it reads on the water,
// then the anchor itself on top. exact = black anchor, near = white anchor.
export function AnchorMark({ kind, size = 16 }: { kind: 'exact' | 'near'; size?: number }) {
  const shape = (
    <><circle cx="12" cy="5.3" r="2" /><line x1="12" y1="7.3" x2="12" y2="20" /><line x1="8.5" y1="10.8" x2="15.5" y2="10.8" /><path d="M5 13.5 Q5.5 20 12 20 Q18.5 20 19 13.5" /></>
  );
  return (
    <svg className={`anchor-mark anchor-mark--${kind}`} viewBox="0 0 24 24" width={size} height={size} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="anchor-mark__edge" strokeWidth={5}>{shape}</g>
      <g className="anchor-mark__body" strokeWidth={2.4}>{shape}</g>
    </svg>
  );
}

// The anchor shape alone, small, for the totals grid. The white one gets a dark outline underneath (CSS) so it reads on light water.
export function MiniAnchor() {
  const shape = (
    <><circle cx="12" cy="5.3" r="2" /><line x1="12" y1="7.3" x2="12" y2="20" /><line x1="8.5" y1="10.8" x2="15.5" y2="10.8" /><path d="M5 13.5 Q5.5 20 12 20 Q18.5 20 19 13.5" /></>
  );
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="mini-anchor__edge">{shape}</g>
      <g className="mini-anchor__body">{shape}</g>
    </svg>
  );
}

// Feedback dots in a fixed grid: filled = right ship, right spot. Ring = right ship, wrong spot.
// On the newest row they light up one at a time.
function Pegs({ feedback, slots, reveal }: { feedback: Feedback | null; slots: number; reveal: boolean }) {
  const label = feedback ? `${feedback.exact} right spot, ${feedback.near} wrong spot` : 'No feedback yet';
  const pegs = [];
  for (let i = 0; i < slots; i++) {
    const kind = !feedback ? 'blank' : i < feedback.exact ? 'exact' : i < feedback.exact + feedback.near ? 'near' : 'miss';
    const style = { '--i': i } as CSSProperties; // read by the CSS to delay each dot a little more
    // Right ship, right spot = small black anchor. Right ship, wrong spot = small white anchor. Otherwise a tiny dot.
    pegs.push(kind === 'exact' || kind === 'near'
      ? <span key={i} className={`mini-anchor mini-anchor--${kind}${reveal ? ' peg--reveal' : ''}`} style={style}><MiniAnchor /></span>
      : <span key={i} className={`peg peg--${kind}`} style={style} />);
  }
  return <div className={`pegs${slots > 4 ? ' pegs--wide' : ''}`} role="img" aria-label={label}>{pegs}</div>;
}
