// Settings: how the game looks and behaves. Harbor light (Light, Dark or Auto: data/look.ts does the switching),
// Descriptions (the how-it-works lines, shown for a player's first few wins), and the No match plane.
import { useState } from 'react';
import { Scenery } from '../../art/Scenery';
import { BottleShape } from '../../art/icons';
import { PlaneIcon } from '../../art/Plane';
import { InfoCard } from '../../ui/InfoCard';
import { PillGroup } from '../../ui/PillGroup';
import { isDark, setLook } from '../../data/look';
import { QUIET_AFTER_WINS, setDescriptions } from '../../data/tips';
import { planeIsOn, setPlaneChoice } from '../../data/api';
import type { Look } from '../../model/settings';
import { usePrefs } from '../../data/usePrefs';
import { descriptionsShown } from '../../data/tips';

export function Settings() {
  const prefs = usePrefs();
  const { look } = prefs;
  const descOn = descriptionsShown(prefs);
  const [planeOn, setPlaneOn] = useState(() => planeIsOn());
  return (
    <>
      <header id="fleet-settings" className="fleet__section-head">
        <h2>Settings</h2>
      </header>
      <InfoCard variant="look" art={<Scenery kind={isDark(look) ? 'lighthouse-striped-lit' : 'lighthouse-striped'} size={1.1} />}
        title="Harbor light"
        line={look === 'auto' ? `Follows your device (now: ${isDark(look) ? 'stormy night' : 'daytime'}).` : look === 'dark' ? 'Dusk: a steel-blue harbor.' : look === 'storm' ? 'Stormy night: a dark harbor with a storm glow.' : 'The daytime harbor.'}>
        <PillGroup<Look> label="Harbor light" variant="segmented" value={look} onChange={setLook}
          options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dusk' }, { value: 'storm', label: 'Storm' }, { value: 'auto', label: 'Auto' }]} />
      </InfoCard>
      <InfoCard variant="switch" switchOn={descOn} lit={descOn}
        onClick={() => setDescriptions(descOn ? 'off' : 'on')}
        art={<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><BottleShape /></svg>}
        title={`Descriptions · ${descOn ? 'On' : 'Off'}`}
        line={descOn
          ? `The how-it-works lines on the board and on this page. They step aside after your first ${QUIET_AFTER_WINS} wins. Tap to hide them.`
          : 'Hidden for a calmer board; How to play still has them all. Tap to show them again.'} />
      <InfoCard variant="switch" switchOn={planeOn} lit={planeOn}
        onClick={() => { const next = !planeOn; setPlaneChoice(next ? 'on' : 'off'); setPlaneOn(next); }}
        art={<PlaneIcon size={0.95} />}
        title={`No match plane · ${planeOn ? 'On' : 'Off'}`}
        line={planeOn
          ? 'Flies a banner across row 1 when your first guess finds no ships. Tap to turn it off.'
          : 'Tap to turn it on: it flies a banner across row 1 when your first guess finds no ships.'} />
    </>
  );
}
