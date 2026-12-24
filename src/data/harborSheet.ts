// Where the player left the harbor win screen's results sheet (HarborResults), so the results roll up by themselves
// only the first time a game's harbor is shown. Coming back later that day, the sheet stays where they left it.
// One entry, for the latest game only, so it never grows. Kept in this browser (localStorage), like data/prefs.ts.
const KEY = 'fog:harbor-sheet';

type Saved = { game: string; up: boolean };

// game: which game's harbor (its day and mode). null: this game's harbor hasn't been shown yet.
export function sheetFor(game: string): boolean | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
    return saved?.game === game ? saved.up : null;
  } catch { return null; }
}

export function rememberSheet(game: string, up: boolean) {
  try { localStorage.setItem(KEY, JSON.stringify({ game, up } satisfies Saved)); } catch { /* storage unavailable: it just rolls up again */ }
}
