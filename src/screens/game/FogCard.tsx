// The hidden fleet at the top. Clouds drift over it while playing; when the game ends
// they part and fade, and the answer fades in underneath.
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Boat } from '../../art/Boat';
import { MODES, SHIP_COUNT } from '../../rules/game';
import { slotsOf } from '../../rules/reducer';
import { SHIP_KINDS, SHIP_NAMES } from '../../rules/ships';
import type { Ship } from '../../model/ids';
import type { GameState } from '../../model/game';
import { Description } from '../../game-pieces/Description';
import { cx } from '../../ui/cx';
import { Water } from './board/Board';

// How often one of the shapes in the fog changes.
const SHAPE_CHANGE_MS = 2400;

// The fog card is kept small so the board gets the room: its ships are drawn at this fraction of board size.
// Once found, the fleet is drawn at full board size, the same as the ships in the rows below it.
const FOG_SCALE = 0.72;

// How long a sighting takes to drift back into the fog.
const SIGHTING_OUT_MS = 700;

// sighting: a note (the albatross, a lobster) that comes in out of the fog and takes the card over for a moment,
// then drifts back into the fog and the hidden ships return. The card keeps its size, so nothing else moves.
export function FogCard({ state, boatSize, sighting = null, onSightingTap }: { state: GameState; boatSize: number; sighting?: ReactNode; onSightingTap?: () => void }) {
  const [shownSighting, setShownSighting] = useState<ReactNode>(sighting);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (sighting) { setShownSighting(sighting); setLeaving(false); return; }
    if (!shownSighting) return;
    setLeaving(true);
    const t = window.setTimeout(() => { setShownSighting(null); setLeaving(false); }, SIGHTING_OUT_MS);
    return () => window.clearTimeout(t);
  }, [sighting]); // eslint-disable-line react-hooks/exhaustive-deps
  const { ships } = MODES[state.mode];
  const slots = slotsOf(state);
  const randomShip = (): Ship => Math.floor(Math.random() * Math.min(ships, SHIP_COUNT));
  const over = state.status !== 'playing';
  // A daily loss keeps the fleet hidden until the player taps Reveal the fleet (they may want to keep trying).
  const hidden = state.status === 'lost' && !state.revealed;
  const answer = hidden ? null : state.answer;
  const lifting = over && !hidden;


  // While the fleet is hidden, each spot shows a faint ship shape. They are picked at random
  // and have nothing to do with the answer; every so often one of them changes.
  const [shapes, setShapes] = useState<Ship[]>(() => Array.from({ length: slots }, randomShip));
  // A new practice game with a different number of spots: one shape for each spot again.
  if (shapes.length !== slots) setShapes(Array.from({ length: slots }, randomShip));
  // The shape that was just replaced: it fades out slowly underneath while the new one fades in.
  const [outgoing, setOutgoing] = useState<{ spot: number; ship: Ship; id: number } | null>(null);
  useEffect(() => {
    if (lifting) return;
    let last = -1; // the spot that changed last time: the next change is always somewhere else
    const timer = window.setInterval(() => {
      let i = Math.floor(Math.random() * slots);
      while (slots > 1 && i === last) i = Math.floor(Math.random() * slots);
      last = i;
      setShapes((old) => {
        const next = [...old];
        let ship = randomShip();
        while (ship === next[i]) ship = randomShip(); // always a different shape, so the change shows
        setOutgoing({ spot: i, ship: old[i], id: Date.now() });
        next[i] = ship;
        return next;
      });
    }, SHAPE_CHANGE_MS);
    return () => window.clearInterval(timer);
  }, [lifting]);

  let label = `${slots} ships are out in the fog. Ships can repeat.`;
  if (state.status === 'won') label = 'The fog lifts. Here is the fleet.';
  if (state.status === 'lost') label = hidden ? 'The fleet is still out there in the fog' : 'The fog lifts. This was the fleet.';

  return (
    <div className={cx('fog-card', lifting && 'is-lifting', !!shownSighting && 'is-sighting', leaving && 'is-leaving')}>
      <div className={cx('fog-card__fleet', lifting && 'is-revealing')}>
        <Description className="fog-card__label">{label}</Description>
        {/* Once the fog lifts, the fleet floats on the board's own water, with a soft glow behind it: sunlight where
            the fog was (moonlight at dusk). No boxes, so the answer looks like ships at sea, not prizes. */}
        <div className={cx('fog-card__row', answer && 'fog-card__row--answer')}>
          {answer && <><span className="fog-card__glow" aria-hidden="true" /><Water slots={slots} layer="back" /></>}
          {Array.from({ length: slots }, (_, i) => {
            const ship = answer ? answer[i] : null;
            return (
              <div
                key={i}
                className={cx('fog-spot', ship !== null && 'is-shown')}
                role="img"
                aria-label={ship !== null ? `Spot ${i + 1}, ${SHIP_NAMES[SHIP_KINDS[ship]]}` : `Spot ${i + 1}, hidden in fog`}
              >
                {ship !== null
                  ? <Boat kind={SHIP_KINDS[ship]} size={boatSize} />
                  : <>
                      {outgoing?.spot === i && (
                        <span key={`out-${outgoing.id}`} className="fog-spot__shape fog-spot__shape--out" aria-hidden="true"><Boat kind={SHIP_KINDS[outgoing.ship]} size={boatSize * FOG_SCALE} /></span>
                      )}
                      <span key={shapes[i]} className="fog-spot__shape"><Boat kind={SHIP_KINDS[shapes[i]]} size={boatSize * FOG_SCALE} /></span>
                    </>}
              </div>
            );
          })}
          {answer && <Water slots={slots} layer="front" />}
        </div>
      </div>
      {shownSighting && (
        <div className="fog-sighting" role="status" onClick={onSightingTap} title="Tap to close">{shownSighting}</div>
      )}
      {/* Four clouds: two low and wide, two smaller and higher. When the fleet is found they part and lift away. */}
      <div className={cx('cloud', 'cloud--left', lifting && 'is-lifting')} aria-hidden="true" />
      <div className={cx('cloud', 'cloud--right', lifting && 'is-lifting')} aria-hidden="true" />
      <div className={cx('cloud', 'cloud--high-left', lifting && 'is-lifting')} aria-hidden="true" />
      <div className={cx('cloud', 'cloud--high-right', lifting && 'is-lifting')} aria-hidden="true" />
    </div>
  );
}
