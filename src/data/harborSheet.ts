// Where the player left the harbor win screen's results sheet (HarborResults), so the results roll up by themselves
// only the first time a game's harbor is shown. Coming back later, even after switching to another game's harbor
// and back, the sheet stays where they left it (switching used to roll it up again every time).
// The last few games only (the day's four boards and a little history), so it never grows. Kept in this browser
// (localStorage), like data/prefs.ts.
const KEY = 'fog:harbor-sheet';
const KEEP = 8;

type Saved = { game: string; up: boolean }[];

function load(): Saved {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    // An older save held one entry, not a list.
    return Array.isArray(saved) ? saved as Saved : saved && typeof saved === 'object' ? [saved as Saved[number]] : [];
  } catch { return []; }
}

// game: which game's harbor (its day and mode). null: this game's harbor hasn't been shown yet.
export function sheetFor(game: string): boolean | null {
  return load().find((s) => s.game === game)?.up ?? null;
}

export function rememberSheet(game: string, up: boolean) {
  const rest = load().filter((s) => s.game !== game);
  try { localStorage.setItem(KEY, JSON.stringify([{ game, up }, ...rest].slice(0, KEEP))); } catch { /* storage unavailable: it just rolls up again */ }
}
