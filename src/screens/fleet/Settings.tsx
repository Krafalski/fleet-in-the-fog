// Settings: how the game looks and behaves. Harbor light (Light, Dusk, Storm or Auto: data/look.ts does the switching;
// holding its lighthouse picture for 2 seconds shows or hides the unfinished Poster look, on this device only),
// Descriptions (the how-it-works lines, shown for a player's first few wins), the No match plane, and the albatross's
// and lobster's moves (on by default; off, they just appear by the score).
import { useState } from 'react';
import { Scenery } from '../../art/Scenery';
import { BottleShape } from '../../art/icons';
import { PlaneIcon } from '../../art/Plane';
import { NoteFlag } from '../../art/NoteFlag';
import { InfoCard } from '../../ui/InfoCard';
import { useLongPress } from '../../ui/useLongPress';
import { PillGroup } from '../../ui/PillGroup';
import { isDark, setLook } from '../../data/look';
import { QUIET_AFTER_WINS, setDescriptions } from '../../data/tips';
import { planeIsOn, setPlaneChoice } from '../../data/api';
import type { Look } from '../../model/settings';
import { usePrefs } from '../../data/usePrefs';
import { loadPrefs, savePrefs, welcomeOn, WELCOME_TIMES } from '../../data/prefs';
import { descriptionsShown } from '../../data/tips';
import { HelperArt } from '../../art/Helpers';

export function Settings() {
  const prefs = usePrefs();
  const { look } = prefs;
  const descOn = descriptionsShown(prefs);
  const [planeOn, setPlaneOn] = useState(() => planeIsOn());
  const posterOn = prefs.posterUnlocked;
  const posterHold = useLongPress(() => {
    const now = loadPrefs();
    savePrefs({ ...now, posterUnlocked: !now.posterUnlocked, look: now.posterUnlocked && now.look === 'poster' ? 'light' : now.look });
  });
  const lookOptions: { value: Look; label: string }[] = [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dusk' }, { value: 'storm', label: 'Storm' },
    ...(posterOn ? [{ value: 'poster' as Look, label: 'Poster' }] : []), { value: 'auto', label: 'Auto' }];
  return (
    <>
      <header id="fleet-settings" className="fleet__section-head">
        <h2>Settings</h2>
      </header>
      <InfoCard variant="look" art={<span className="settings__hold" {...posterHold}><Scenery kind={isDark(look) ? 'lighthouse-striped-lit' : 'lighthouse-striped'} size={1.1} /></span>}
        title="Harbor light"
        line={look === 'auto' ? `Follows your device (now: ${isDark(look) ? 'stormy night' : 'daytime'}).` : look === 'dark' ? 'Dusk: a steel-blue harbor.' : look === 'storm' ? 'Stormy night: a dark harbor with a storm glow.' : look === 'poster' ? 'An old travel poster: a sunset over a teal sea.' : 'The daytime harbor.'}>
        <PillGroup<Look> label="Harbor light" variant="segmented" value={look} onChange={setLook}
          options={lookOptions} />
      </InfoCard>
      <InfoCard variant="switch" switchOn={descOn} lit={descOn}
        onClick={() => setDescriptions(descOn ? 'off' : 'on')}
        art={<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><BottleShape /></svg>}
        title={`Descriptions · ${descOn ? 'On' : 'Off'}`}
        line={descOn
          ? `The how-it-works lines on the board and on this page, and the harbor's tap hints. They step aside after your first ${QUIET_AFTER_WINS} wins. Tap to hide them.`
          : "Hidden for a calmer board and harbor; How to play still has them all. Tap to show them again."} />
      <InfoCard variant="switch" switchOn={planeOn} lit={planeOn}
        onClick={() => { const next = !planeOn; setPlaneChoice(next ? 'on' : 'off'); setPlaneOn(next); }}
        art={<PlaneIcon size={0.95} />}
        title={`No match plane · ${planeOn ? 'On' : 'Off'}`}
        line={planeOn
          ? 'Flies a banner across row 1 when your first guess finds no ships. Tap to turn it off.'
          : 'Tap to turn it on: it flies a banner across row 1 when your first guess finds no ships.'} />
      <InfoCard variant="switch" switchOn={prefs.flagFill} lit={prefs.flagFill}
        onClick={() => savePrefs({ ...loadPrefs(), flagFill: !prefs.flagFill })}
        art={<NoteFlag kind="exact" size={1.3} />}
        title={`Right-spot flags fill your row · ${prefs.flagFill ? 'On' : 'Off'}`}
        line={prefs.flagFill
          ? 'A ● flag puts its ship in the same empty spot of the row you\'re building, and of each new row. Tap to turn it off.'
          : 'Flags are just notes. Tap to have a ● flag fill its spot in the row you\'re building.'} />
      <InfoCard variant="switch" switchOn={prefs.animalMoves} lit={prefs.animalMoves}
        onClick={() => savePrefs({ ...loadPrefs(), animalMoves: !prefs.animalMoves })}
        art={<Scenery kind="albatross" size={0.9} />}
        title={`Albatross and lobster moves · ${prefs.animalMoves ? 'On' : 'Off'}`}
        line={prefs.animalMoves
          ? 'The albatross flies in and the lobster climbs up the rows. Tap to turn their moves off.'
          : 'They just appear by the score. Tap to turn their moves back on.'} />
      <InfoCard variant="switch" switchOn={welcomeOn(prefs)} lit={welcomeOn(prefs)}
        onClick={() => savePrefs({ ...loadPrefs(), trainingWelcome: welcomeOn(prefs) ? WELCOME_TIMES : 0 })}
        art={<HelperArt helper="knuth" size={36} />}
        title={`Training's welcome · ${welcomeOn(prefs) ? 'On' : 'Off'}`}
        line={welcomeOn(prefs)
          ? 'Opening Training shows the helpers, the treasures and what the marks mean. Tap to turn it off.'
          : 'Tap to show it again the next three times you open Training.'} />
    </>
  );
}
