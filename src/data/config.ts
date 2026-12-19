// The game's own settings. (Test switches for building and testing live in dev/flags.ts.)

// Fleet screen, the "First year / Second year / Third year" strip under a boat.
// true = always show all three colorways. false = show only the ones the player has unlocked.
export const showAllColorways = false;

// Which color theme the game wears. 'harbor' is the one in theme.css under :root.
// To add another, see the note at the bottom of theme.css.
export const THEME = 'harbor';

// When each day's new game starts, as a clock time in one time zone. Daylight saving is handled for you.
// '00:00' in 'UTC' is midnight UTC. For 7:30 in the evening, New York time: '19:30' and 'America/New_York'.
// A game that starts after noon is named for the next day, because that is when most people play it.
export const NEW_GAME_TIME = '00:00';
// The web version: midnight in New York, so a day of play matches the calendar for Karo and her mom (Dec 13).
// The Reddit version stays on UTC for players everywhere; see docs/LATER.md before carrying this over.
export const NEW_GAME_ZONE = 'America/New_York';

// A second board of each game at noon (12 hours after NEW_GAME_TIME), web only: Reddit keeps one a day.
// The streak and the boats count days, so a second board is another chance, not more loot (docs/TWO-BOARDS-PLAN.md).
export const NOON_BOARDS = true;

// The most times one ship can appear in an answer, in every mode.
// null = no limit (classic Mastermind: some days the whole fleet can be one boat). 2 is gentle, 3 allows surprises.
export const MAX_REPEATS: number | null = null;
