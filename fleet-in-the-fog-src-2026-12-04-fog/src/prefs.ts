// Player settings that belong to this browser, not to a game: kept in localStorage.
// (On Devvit these could move to the server later; for now they're just conveniences.)
import { STORE } from './api';

const KEY = `${STORE}:prefs`;
import type { PracticeMode } from './game/game';

// carry: start each row with the ships that were in the right spot. practice: the size last chosen in Practice.
// notesTip: the one-time tip about note flags has been seen.
// shareKeyFor: the board (date:mode) whose Copy result was pressed, so its key stays shown for that board.
// look: Light (the daytime harbor), Dark (dusk) or Auto (follow the device's dark setting). See look.ts.
export type Look = 'light' | 'dark' | 'auto';
// descriptions: show the explanation lines? 'auto' shows them until 4 wins (tips.ts). winsSeen: the last win count.
export type Descriptions = 'auto' | 'on' | 'off';
export type Prefs = { carry: boolean; practice: PracticeMode; notesTip: boolean; look: Look; shareKeyFor: string; descriptions: Descriptions; winsSeen: number };
const DEFAULTS: Prefs = { carry: true, practice: 'practice-easy', notesTip: false, look: 'auto', shareKeyFor: '', descriptions: 'auto', winsSeen: 0 };

export function loadPrefs(): Prefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}
export function savePrefs(prefs: Prefs) {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage unavailable: setting just won't stick */ }
}
