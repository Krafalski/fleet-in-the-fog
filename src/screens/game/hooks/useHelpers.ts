// The two helpers: the Lookout (rules out a ship that isn't in the fleet, +1) and the Spyglass (locks in a ship
// that's in the right spot: free while golden ones last, otherwise +2). Both are asked ahead (asking changes
// nothing), so their buttons always show whether they can be used and what they'd cost.
import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import { api } from '../../../data/api';
import { SHIP_KINDS, SHIP_NAMES } from '../../../rules/ships';
import type { Action } from '../../../rules/reducer';
import type { Ship } from '../../../model/ids';
import type { GameState } from '../../../model/game';
import type { SpyglassCheck } from '../../../model/views';

const JUST_OUT_MS = 800; // how long a ruled-out ship's button lights up

export function useHelpers(state: GameState, today: string, practice: boolean, dispatch: Dispatch<Action>, say: (line: string) => void) {
  // Lookouts run out once every ship that isn't in the fleet is greyed out, by a Lookout or by a row with no anchors.
  const [hintsLeft, setHintsLeft] = useState(true);
  useEffect(() => {
    let live = true;
    api.askHint(state).then((ship) => { if (live) setHintsLeft(ship !== null); });
    return () => { live = false; };
  }, [state.ruledOut.length, state.guesses.length, state.dateKey, state.mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const [justOut, setJustOut] = useState<Ship | null>(null);

  // A helper that's still on its way: a second tap in that moment is ignored, so it's never used twice.
  const busy = useRef(false);
  async function once<T>(work: () => Promise<T>): Promise<T | null> {
    if (busy.current) return null;
    busy.current = true;
    try { return await work(); } finally { busy.current = false; }
  }

  async function useLookout() {
    if (!hintsLeft) return;
    const ship = await once(() => api.askHint(state));
    if (ship === null) return;
    dispatch({ type: 'HINT_GIVEN', ship });
    // Make it noticeable: the ship's button lights up for a moment, and a line says what happened.
    setJustOut(ship);
    window.setTimeout(() => setJustOut(null), JUST_OUT_MS);
    say(`Lookout: no ${SHIP_NAMES[SHIP_KINDS[ship]].toLowerCase()} out there. +1 to your score.`);
  }

  // The Spyglass works on the Open Sea, and in Practice with totals only.
  const [spy, setSpy] = useState<SpyglassCheck | null>(null);
  useEffect(() => {
    let live = true;
    api.checkSpyglass(state).then((check) => { if (live) setSpy(check); });
    return () => { live = false; };
  }, [state.guesses.length, state.locked?.join(','), state.status, state.perSpot, state.rounds, state.dateKey, state.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  async function useSpyglass() {
    if (!spy?.available) return;
    const used = await once(() => api.useSpyglass(state, today));
    if (!used) return;
    dispatch({ type: 'SPYGLASS', spot: used.spot, ship: used.ship, cost: used.cost });
    // When the last golden one is gone, the line also says when more come.
    const left = used.golden ? spy.goldenLeft - 1 : 0;
    const more = spy.nextBoat
      ? `Next golden Spyglass comes with the ${spy.nextBoat.name.toLowerCase()}, in ${spy.nextBoat.days} ${spy.nextBoat.days === 1 ? 'day' : 'days'}.`
      : 'You have every boat, so no more golden ones.';
    say(used.golden
      ? `Spyglass: spot ${used.spot + 1} locked in, free. ${left > 0 ? `${left} golden left.` : `That was your last golden Spyglass. ${more}`}`
      : `Spyglass: spot ${used.spot + 1} locked in, +${used.cost} to your score.${practice || state.rounds > 1 ? '' : ` No golden ones left. ${more}`}`);
  }

  return { hintsLeft, justOut, useLookout, spy, useSpyglass };
}
