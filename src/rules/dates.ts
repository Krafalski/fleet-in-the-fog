// Date helpers. A dateKey is a UTC day written as '2026-11-15'.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function toDate(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00Z`);
}

export function addDays(dateKey: string, days: number): string {
  const d = toDate(dateKey);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// The Monday of the week this day is in.
export function weekStart(dateKey: string): string {
  const weekday = toDate(dateKey).getUTCDay(); // 0 = Sunday
  return addDays(dateKey, -((weekday + 6) % 7));
}

export function weekdayName(dateKey: string): string {
  return WEEKDAYS[toDate(dateKey).getUTCDay()];
}

// 'Monday': the day spelled out (the Harbor log's ledger has room for it).
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function weekdayLong(dateKey: string): string {
  return WEEKDAYS_LONG[toDate(dateKey).getUTCDay()];
}

// 'Nov 15, 2026', or 'Nov 15' with withYear = false.
export function formatDate(dateKey: string, withYear = true): string {
  const d = toDate(dateKey);
  const short = `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  return withYear ? `${short}, ${d.getUTCFullYear()}` : short;
}

// A day's parts as words and numbers, for an engraving: '2027-12-24' -> { month: 'December', day: 24, year: 2027 }.
export function dateParts(dateKey: string): { month: string; day: number; year: number } {
  const d = toDate(dateKey);
  return { month: MONTH_NAMES[d.getUTCMonth()], day: d.getUTCDate(), year: d.getUTCFullYear() };
}
