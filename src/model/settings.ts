// How one player likes the game, on this device. Types only. See docs/DATA-MODEL.md, Part 3 (D).
import type { PracticeMode } from './ids';

// carry: start each row with the ships that were in the right spot. practice: the size last chosen in Practice.
// notesTip: the one-time tip about note flags has been seen.
// shareKeyFor: the board (date:mode) whose Copy result was pressed, so its key stays shown for that board.
// look: Light (the daytime harbor), Dark (dusk), Storm (a true dark mode, Dec 18) or Auto (follow the device's dark
// setting). See look.ts.
export type Look = 'light' | 'dark' | 'storm' | 'auto';

// descriptions: show the explanation lines? 'auto' shows them until 4 wins (tips.ts). winsSeen: the last win count.
export type Descriptions = 'auto' | 'on' | 'off';

export type Prefs = { carry: boolean; practice: PracticeMode; notesTip: boolean; look: Look; shareKeyFor: string; descriptions: Descriptions; winsSeen: number };
