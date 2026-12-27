// The name the game's saved keys start with. Its own module so the settings (data/prefs.ts) and the save layer
// (data/api.ts) can both use it without importing each other.
import { answerTrial, testGame } from '../dev/flags';

// Test games get their own storage, so flipping testGame never mixes them with real games.
// ?answer=... trial games (dev/flags) get a save of their own too, wiped on every page load in devUrl.ts.
export const STORE = answerTrial ? 'fog-trial' : testGame ? 'fog-test' : 'fog';
