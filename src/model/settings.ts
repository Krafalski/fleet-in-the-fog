// How one player likes the game, on this device. Types only. See docs/DATA-MODEL.md, Part 3 (D).

// carry: start each row with the ships that were in the right spot. (Practice's setup is kept with its save:
// data/api.ts, rules/practice.ts.)
// notesTip: the one-time tip about note flags has been seen.
// shareKeyFor: the board (date:mode) whose Copy result was pressed, so its key stays shown for that board.
// look: Light (the daytime harbor), Dark (dusk), Storm (a true dark mode) or Auto (follow the device: daytime
// in light mode, Storm in dark mode). See data/look.ts.
export type Look = 'light' | 'dark' | 'storm' | 'auto' | 'poster';

// descriptions: show the explanation lines? 'auto' shows them until 4 wins (tips.ts). winsSeen: the last win count.
export type Descriptions = 'auto' | 'on' | 'off';

// harborTips: teaching "tap anything" in the harbor (rules/harborTeaching.ts): the day it started ('' not yet), the
// things tapped while ringed (their note keys), and whether anything has been tapped at all.
export type HarborTips = { since: string; taught: string[]; anyTap: boolean };
// animalMoves: the albatross flies in and the lobster climbs in (Settings can turn their moves off: they just appear).
// trainingWelcome: how many times Training's welcome card has opened; it stops at WELCOME_TIMES (data/prefs.ts), which
// "Don't show this again" sets at once and Settings sets back to 0 to bring it back.
// posterUnlocked: the unfinished Poster look is offered (a hidden switch: hold the Harbor light picture in Settings).
// mentor: Practice's Mentor (docs/MENTOR-PLAN.md): on or off (the tray's Mentor button), and what it shows (its Options).
// flagFill: a ● note flag puts its ship in the same, empty spot of the row being built (after a short pause).
export type Prefs = { carry: boolean; notesTip: boolean; look: Look; shareKeyFor: string; descriptions: Descriptions; winsSeen: number;
  harborTips: HarborTips; animalMoves: boolean; trainingWelcome: number; flagFill: boolean; posterUnlocked: boolean; mentor: MentorPrefs };
export type MentorPrefs = { on: boolean; fleetsLeft: boolean; known: boolean; sure: boolean; out: boolean };
