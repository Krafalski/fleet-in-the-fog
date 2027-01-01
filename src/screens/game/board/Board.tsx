// The guess rows: logged rows, the current row, and the empty rows still to come.
// Each row is one strip of water with the ships floating in it.
// Scrolls when there are more rows than fit, and keeps the current row in view.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { boardRows, firstTryRows, slotsOf, tryOfRow } from '../../../rules/reducer';
import { WaveSlot } from './WaveSlot';
import { BannerPlane } from './BannerPlane';
import { notePlaneFlight, planeMayFly } from '../../../data/api';
import { FLAG_TAP } from '../../../dev/flags';
import { SpotMarks } from './SpotMarks';
import { Pegs } from '../../../game-pieces/Pegs';
import { HintSlots } from '../../../game-pieces/HintSlots';
import type { HintCount } from '../../../rules/hintCount';
import type { GameState, NoteFlag } from '../../../model/game';
import type { MentorPrefs } from '../../../model/settings';
import type { MentorRow } from '../../../rules/solver/mentor';
import type { SlotMark } from '../../../rules/solver/knowledge';
import type { PlaneBoard } from '../../../model/player';
import { cx } from '../../../ui/cx';
import { useClickAway } from '../../../ui/useClickAway';
import { markWhy } from '../mentor/mentorWords';
import { SHIP_KINDS, SHIP_NAMES } from '../../../rules/ships';

// When the game ends, the finished board holds still this long so you can see it, then the ships leave.
export const END_HOLD_MS = 2500;

type Props = {
  state: GameState; boatSize: number; onTapSlot: (slot: number) => void;
  onMoveShip?: (from: number, to: number) => void; // drag a ship to another spot in the current row
  onNote?: (row: number, spot: number) => void;    // tap a ship in a finished row: next note flag
  practice?: boolean; // for counting the No match plane per board
  lastRow?: 'won' | 'lost' | 'playing'; // set for a moment when the game ends, to light up the final row
  onClearRow?: () => void; // the little ✕ on the row you're building: take its ships off
  hints?: HintCount[] | null; // the finished board: the hints used on each row, shown at its end
  mentor?: BoardMentor | null; // Practice's Mentor: each logged row's marks and fleets left, and which of them to show
};
// What Mentor shows on the board (docs/MENTOR-PLAN.md): the rows (rules/solver/mentor.ts) and the player's Options.
export type BoardMentor = { rows: MentorRow[]; show: Pick<MentorPrefs, 'fleetsLeft' | 'known' | 'sure' | 'out'> };

export function Board({ state, boatSize, onTapSlot, onMoveShip, onNote, lastRow, onClearRow, practice, hints, mentor }: Props) {
  const slots = slotsOf(state);
  const planeBoard: PlaneBoard = `${practice ? 'practice-' : ''}${state.perSpot ? 'bay' : 'sea'}`;
  const maxGuesses = boardRows(state);
  const tries = state.tries ?? [];
  const latestTry = tries.length;
  const baseRows = firstTryRows(state);
  const currentRow = state.status === 'playing' ? state.guesses.length : -1;
  const newestRow = state.guesses.length - 1;
  const currentRef = useRef<HTMLDivElement | null>(null);
  // Rows that go away (a new Practice game with fewer rows) fade out first instead of vanishing.
  const [shownRows, setShownRows] = useState(maxGuesses);
  useEffect(() => {
    if (maxGuesses >= shownRows) { setShownRows(maxGuesses); return; }
    const timer = window.setTimeout(() => setShownRows(maxGuesses), 300);
    return () => window.clearTimeout(timer);
  }, [maxGuesses]);

  // No match on the very first guess: a little plane tows a "No match" banner across row 1 (the first 3 times in all unless the player turns it On, see PLANE_FLIGHTS in api.ts).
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
  // A finished Mentor board: tap a ship to read why it has its mark (only once the game is over, when taps no longer
  // raise note flags). One explanation at a time; a tap elsewhere or Escape closes it.
  const [why, setWhy] = useState<{ row: number; spot: number } | null>(null);
  const closeWhy = useCallback(() => setWhy(null), []);
  const whyBox = useClickAway<HTMLDivElement>(why !== null, closeWhy);
  const explains = !!mentor && state.status !== 'playing' && !lastRow;
  const [drag, setDrag] = useState<{ from: number; x: number; y: number; over: number | null } | null>(null);
  const slotAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest('.row.is-current [data-slot]');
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
      <div key={r} ref={isCurrent ? currentRef : null} style={{ ['--row' as string]: r }} className={cx('row', r >= baseRows && !tries.length && 'row--extra', earlier && 'row--earlier', leaving && 'is-leaving', isCurrent && 'is-current', lastRow && r === newestRow && (lastRow === 'won' ? 'is-found' : 'is-missed'))}>
        {/* On the row you're building, once it has a ship, its number becomes a little ✕ that clears the row. */}
        {isCurrent && onClearRow && state.current.some((ship) => ship !== null)
          ? <button type="button" className="row__clear" onClick={onClearRow} aria-label={`Clear row ${r + 1}`} title="Clear row"><svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 2.5 L9.5 9.5 M9.5 2.5 L2.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
          : <span className="row__num">{r + 1}</span>}
        <div className="row__slots">
          <div
            className={cx('sea', `sea--${tone}`)}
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
                onTap={isCurrent ? () => { if (!skipClick.current) onTapSlot(i); } : isPast && onNote && state.status === 'playing' ? () => noteTap(r, i)
                  : isPast && explains ? () => setWhy(why?.row === r && why.spot === i ? null : { row: r, spot: i }) : undefined}
                note={isPast ? shownFlag(state, r, i) : undefined}
                mark={isPast && !lastRow ? shownMark(mentor, r, i) : null}
                count={isPast && !lastRow && shownMark(mentor, r, i) ? mentor!.rows[r]?.counts[i] ?? null : null}
                movable={isCurrent}
                locked={isCurrent && state.locked?.[i] != null}
                drag={isCurrent && drag?.from === i ? drag : null}
                dropTarget={isCurrent && drag !== null && drag.over === i && drag.from !== i}
              />
            ))}
            <Water slots={slots} layer="front" />
            {perSpotRow(r) && <SpotMarks spots={state.feedback[r].spots!} reveal={r === newestRow} />}
          </div>
          {why?.row === r && (
            <div ref={whyBox} className="mark-why" role="status">
              {markWhy(SHIP_NAMES[SHIP_KINDS[ships[why.spot]!]], shownMark(mentor, r, why.spot), shownMark(mentor, r, why.spot) ? mentor!.rows[r]?.counts[why.spot] ?? null : null,
                state.guesses.some((g, gr) => g.some((s, gi) => s === ships[why.spot] && mentor!.rows[gr]?.marks[gi] === 'known')))}
            </div>
          )}
        </div>
        {/* With marks under each ship, the end of the row stays empty (older saved rows without marks still show totals). */}
        {/* The finished board puts the row's hint slots after its marks, in the same end column (widened for them). */}
        <Trail hints={hints && isPast ? hints[r] : null} left={isPast && mentor?.show.fleetsLeft ? mentor.rows[r]?.left ?? null : null} found={isPast && state.feedback[r]?.exact === slots} keepRoom={!!mentor?.show.fleetsLeft}>
          {state.perSpot && !(isPast && !state.feedback[r]?.spots)
            ? <div className="pegs pegs--none" aria-hidden="true" />
            : <Pegs feedback={isPast ? state.feedback[r] : null} slots={slots} reveal={r === newestRow} />}
        </Trail>
        {r === 0 && plane && <BannerPlane onDone={() => setPlane(false)} />}
      </div>,
    );
  }
  // The end of the game: on a win the fleet turns and sails home (left, toward the harbor); on a loss it shrinks into the fog.
  const ending = lastRow ? (lastRow === 'won' ? 'is-sailing' : 'is-sinking') : null;
  return <div className={cx('board', state.perSpot && 'board--per-spot', hints && 'board--hints', mentor?.show.fleetsLeft && 'board--mentor', ending)} style={{ ['--end-hold' as string]: `${END_HOLD_MS}ms` } as CSSProperties}>{rows}</div>;
}

// A row's end column: its marks, and beside them the finished board's hint slots or Mentor's fleets left.
// The winning row says "Found" in place of a count (its one fleet left is the fleet itself).
// keepRoom: rows not played yet keep the count's space too, so every row's marks line up.
function Trail({ hints, left = null, found = false, keepRoom = false, children }: { hints: HintCount | null; left?: number | null; found?: boolean; keepRoom?: boolean; children: ReactNode }) {
  if (!hints && left === null && !keepRoom) return <>{children}</>;
  return (
    <div className="row__trail">
      {children}
      {hints && <HintSlots count={hints} />}
      {left === null && keepRoom && <span className="row__left" aria-hidden="true" />}
      {left !== null && (found
        ? <span className="row__left"><b>Found</b></span>
        : <span className="row__left"><b>{left.toLocaleString('en-US')}</b> left</span>)}
    </div>
  );
}

// A logged ship's Mentor mark, if Mentor is on and that kind of mark is switched on in its Options.
function shownMark(mentor: BoardMentor | null | undefined, row: number, spot: number): SlotMark {
  const mark = mentor?.rows[row]?.marks[spot] ?? null;
  return mark && mentor!.show[mark === 'elsewhere' ? 'sure' : mark] ? mark : null; // "In the fleet" covers both dashed marks
}

// One layer of water running the whole width of a row. The back layer sits behind the ships,
// the front layer in front of them, so the ships look like they are in the water.
export function Water({ slots, layer }: { slots: number; layer: 'back' | 'front' }) {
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

// A ● flag shows steel blue while the row being built has a different ship in its spot, before that row is logged
// (logging makes it last: rules/reducer.ts movedFlags).
function shownFlag(state: GameState, row: number, spot: number): NoteFlag | undefined {
  const flag = state.notes?.[`${row}:${spot}`];
  const now = state.current[spot];
  return flag === 'exact' && state.status === 'playing' && now != null && now !== state.guesses[row][spot] ? 'moved' : flag;
}
