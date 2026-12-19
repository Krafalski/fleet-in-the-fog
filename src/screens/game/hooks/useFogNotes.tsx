// The notes that take over the fog card for a moment: an albatross (or a lobster: an albatross on the very first
// guess), a Lookout or Spyglass line, and the one-time tip about note flags. Tap the fog to close the note.
import { useEffect, useRef, useState } from 'react';
import { Creature } from '../../../art/Creature';
import { Scenery } from '../../../art/Scenery';
import { loadPrefs, savePrefs } from '../../../data/prefs';
import { descriptionsShown } from '../../../data/tips';
import { FLAG_TAP } from '../../../dev/flags';
import type { GameState } from '../../../model/game';
import { usePrefs } from '../../../data/usePrefs';

const ALBATROSS_MS = 6000; // how long the albatross note floats over the fog card before it fades away

export function useFogNotes(state: GameState, over: boolean) {
  // How many albatrosses the player has sighted. null = no note; 0 = a Practice albatross (shown, not counted).
  const [albatross, setAlbatross] = useState<number | null>(null);
  const [lobster, setLobster] = useState<number | null>(null); // that albatross was the first guess: how many lobsters
  const albatrossTimer = useRef<number | undefined>(undefined);
  const [line, setLine] = useState(''); // "Lookout: …" / "Spyglass: …"
  useEffect(() => () => window.clearTimeout(albatrossTimer.current), []);

  // A logged guess: show its albatross (and lobster), if it brought one.
  function sawAlbatross(count: number | null | undefined, lobsters: number | null | undefined) {
    setLobster(lobsters ?? null);
    setAlbatross(count ?? null);
    if (count !== undefined && count !== null) {
      window.clearTimeout(albatrossTimer.current);
      albatrossTimer.current = window.setTimeout(() => setAlbatross(null), ALBATROSS_MS);
    }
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

  const albatrossNote = albatross === null ? null : (
    <>
      {lobster !== null
        ? <Creature kind={sea ? 'bluelobster' : 'lobster'} size={0.85} />
        : <Scenery kind="albatross" size={0.85} />}
      {lobster !== null
        ? <p><strong>{lobster > 1 ? 'Another' : 'A'} {sea ? 'blue' : 'red'} lobster!</strong> Every ship right, every spot wrong, on your very first guess.{lobster > 1 ? ` That's ${lobster} in your fleet.` : " It's in your fleet now."}</p>
        : albatross === 0
        ? <p><strong>An albatross!</strong> Every ship right, every spot wrong. Practice ones are just for fun.</p>
        : albatross === 1
        ? <p><strong>An albatross!</strong> Every ship right, every spot wrong. It's in your fleet now.</p>
        : <p><strong>Another albatross!</strong> Every ship right, every spot wrong. That's {albatross} in your fleet.</p>}
    </>
  );
  const [lead, ...rest] = line.split(': ');
  const note = albatrossNote ?? (line ? (
    <p>{rest.length ? <><strong>{lead}:</strong> {rest.join(': ')}</> : line}</p>
  ) : showTip ? (
    <p><strong>Tip:</strong> {FLAG_TAP === 'double' ? 'double tap' : 'tap'} a ship in a finished row to raise a note flag.</p>
  ) : null);
  const close = () => { if (albatross !== null) setAlbatross(null); else if (line) setLine(''); else markTipSeen(); };

  return { note, close, sawAlbatross, say: setLine, clear };
}
