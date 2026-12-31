// Settings, a screen of its own behind the lighthouse in the top bar: how the game looks and behaves. The cards are
// the same ones Your fleet used (screens/fleet/Settings.tsx), with the fleet screen's card styles.
import { Settings } from '../fleet/Settings';

export function SettingsScreen() {
  return (
    <main className="screen fleet settings">
      <Settings />
    </main>
  );
}
