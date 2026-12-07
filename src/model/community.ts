// Everyone's numbers for a board (server only). Types only. See docs/DATA-MODEL.md, Part 3 (F).

// won: how many players found that board's fleet (losses count in players, not in the average). Optional until the server sends it.
export type DayStats = { average: number; players: number; won?: number };
