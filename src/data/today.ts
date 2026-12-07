// The one place the game asks what day it is. Everything else gets `today` passed in.
// Later, on Reddit, the server will say what day it is, so the phone's clock doesn't decide (docs/DATA-MODEL.md, Part 6).
import { dateKeyFor } from '../rules/game';

let fixed: string | null = null;

export function todayKey(): string {
  return fixed ?? dateKeyFor(new Date());
}

// Tests only: pretend it's this day (null = back to the clock).
export function setTodayForTests(day: string | null) { fixed = day; }
