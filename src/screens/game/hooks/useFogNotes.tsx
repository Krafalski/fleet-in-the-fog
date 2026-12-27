// The fog card's notes: an albatross (or a lobster: an albatross on the very first guess) that flies in and sits by
// the score, and the notes that take over the fog card for a moment: a Lookout or Spyglass line, and the one-time tip
// about note flags. Tap the fog to close those.
import { useEffect, useState } from 'react';
import { Creature } from '../../../art/Creature';
import { Scenery } from '../../../art/Scenery';
import { loadPrefs, savePrefs } from '../../../data/prefs';
import { descriptionsShown } from '../../../data/tips';
import { FLAG_TAP } from '../../../dev/flags';
import type { GameState } from '../../../model/game';
import type { CreatureKind } from '../../../model/ids';
import { usePrefs } from '../../../data/usePrefs';


const LEAVE_MS = 450; // an animal still on its way fades out this fast when the next row is logged (animations.css)

export function useFogNotes(state: GameState, over: boolean) {
  // How many albatrosses the player has sighted. null = no note; 0 = a Practice albatross (shown, not counted).
  const [albatross, setAlbatross] = useState<number | null>(null);
  const [lobster, setLobster] = useState<number | null>(null); // that albatross was the first guess: how many lobsters
  const [flightKey, setFlightKey] = useState(0); // each new albatross flies in again (AlbatrossFlight)
  const [flying, setFlying] = useState(false); // on its way to the fog card: its note waits until it lands
  const [line, setLine] = useState(''); // "Lookout: …" / "Spyglass: …"
  const [leaving, setLeaving] = useState<{ key: number; lobster: CreatureKind | null } | null>(null); // fading out early
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(null), LEAVE_MS);
    return () => window.clearTimeout(t);
  }, [leaving]);

  // A logged guess: show its albatross (or lobster), if it brought one. It flies in (AlbatrossFlight), then it and
  // its note stay on the fog card until the next guess is logged.
  function sawAlbatross(count: number | null | undefined, lobsters: number | null | undefined) {
    const brought = count !== undefined && count !== null;
    // Still on its way when the next row is logged: it fades out instead of vanishing mid-move.
    if (flying) setLeaving({ key: flightKey, lobster: lobster !== null ? lobsterKind : null });
    setLobster(brought ? lobsters ?? null : null);
    setAlbatross(brought ? count : null);
    setFlying(brought);
    if (brought) setFlightKey((k) => k + 1);
  }
  const clear = () => { setAlbatross(null); setLine(''); };

  // The one-time Notes tip (the Open Sea and totals-only Practice, where notes help most): shows once a row is
  // logged, until the first flag goes up. Quiet view (Descriptions off) hides it too, without counting it as seen.
  const prefs = usePrefs();
  const [tipSeen, setTipSeen] = useState(() => prefs.notesTip);
  const markTipSeen = () => { setTipSeen(true); savePrefs({ ...loadPrefs(), notesTip: true }); };
  const anyFlag = Object.keys(state.notes ?? {}).length > 0;
  const sea = state.mode === 'hard' || state.mode === 'hard-noon'; // an Open Sea board (either one)
  useEffect(() => { if (anyFlag && !tipSeen) markTipSeen(); }, [anyFlag, tipSeen]); // eslint-disable-line react-hooks/exhaustive-deps
  const showTip = !tipSeen && descriptionsShown(prefs) && !state.perSpot && state.guesses.length > 0 && !over;

  // The animal by the score (FogAnimal), and its line under the fog card.
  const lobsterKind = sea ? 'bluelobster' as const : 'lobster' as const;
  const animal = albatross === null ? null : {
    key: flightKey,
    arriving: flying,
    art: lobster !== null ? <Creature kind={lobsterKind} size={0.85} /> : <Scenery kind="albatross" size={0.85} />,
    note: lobster !== null
      ? <><strong>{lobster > 1 ? 'Another' : 'A'} {sea ? 'blue' : 'red'} lobster!</strong> Every ship right, every spot wrong, on your first row.{lobster > 1 ? ` That's ${lobster} in your fleet.` : " It's in your fleet now."}</>
      : albatross === 0
      ? <><strong>An albatross!</strong> Every ship right, every spot wrong. Practice ones are just for fun.</>
      : albatross === 1
      ? <><strong>An albatross!</strong> Every ship right, every spot wrong. It's in your fleet now.</>
      : <><strong>Another albatross!</strong> Every ship right, every spot wrong. That's {albatross} in your fleet.</>,
  };
  const [lead, ...rest] = line.split(': ');
  const note = line ? (
    <p>{rest.length ? <><strong>{lead}:</strong> {rest.join(': ')}</> : line}</p>
  ) : showTip ? (
    <p><strong>Tip:</strong> {FLAG_TAP === 'double' ? 'double tap' : 'tap'} a ship in a finished row to raise a note flag.</p>
  ) : null;
  const close = () => { if (line) setLine(''); else markTipSeen(); };

  // The albatross (or lobster) on its way in.
  const flight = flying && albatross !== null ? {
    key: flightKey,
    lobster: lobster !== null ? lobsterKind : null,
    done: () => setFlying(false),
  } : null;

  return { note, close, animal, sawAlbatross, say: setLine, clear, flight, leaving };
}
