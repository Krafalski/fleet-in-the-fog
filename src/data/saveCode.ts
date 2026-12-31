// The save code: a player's whole record as one line of letters to copy, keep in a note, and paste back later
// (a backup with no server; docs/LATER.md, "the simple save").
//
// Layout. The first day, then one slot per day up to the last. A day's position is its date, so no date is
// written twice. Each slot holds that day's Bay and Open Sea results, then anything else that happened that day as
// events: a boat or look earned, a sighting, a repair, a golden Spyglass, a compass, a cup. Then the things with no
// day: the look each boat sails in, the extras added for testing, a few settings, and the rows of the last week's
// games (RECENT_DAYS), so those can still be reviewed after a restore. Numbers are packed to the bit
// (data/saveCodeBits.ts), and two check letters at the end catch a code that was cut short or mistyped.
//
// The lists below give each kind a number. Only ever add to their ends: a code stores the numbers, so reordering
// a list would read old codes wrong. A change that can't be made by adding needs a new version (FOG2).
import { BADGES } from '../rules/badges';
import { SIGHTING_KINDS, emptyRecord } from '../rules/progress';
import { MODES as GAME_MODES, hashString, puzzleForDate, score, scoreSpots } from '../rules/game';
import { newGame } from '../rules/reducer';
import { BitReader, BitWriter, fromLetters, toLetters } from './saveCodeBits';
import type { BoatLook, StepLook } from '../model/fleet';
import type { DailyMode } from '../model/ids';
import type { Descriptions, Look, Prefs } from '../model/settings';
import type { DayResult, PlayerRecord, SightingKind } from '../model/player';
import type { GameState, HintUse } from '../model/game';
import type { Ship, Status } from '../model/ids';

export const SAVE_CODE_PREFIX = 'FOG1';

const BOATS: string[] = [...BADGES.map((b) => b.kind), 'ghostDark'];
const SAIL_LOOKS: BoatLook[] = ['color', 'locked', 'sea', 'gold', 'jewel', 'year2', 'year3', 'night'];
const STEP_LOOKS: StepLook[] = ['color', 'sea', 'gold', 'jewel'];
const SIGHTINGS: SightingKind[] = SIGHTING_KINDS;
const MODES: DailyMode[] = ['easy', 'hard'];
// Two bits: the save code keeps these four. A Poster player's code carries Light (the look is only a setting).
const LOOKS: Look[] = ['light', 'dark', 'storm', 'auto'];
const DESCRIPTIONS: Descriptions[] = ['auto', 'on', 'off'];
const CUP_TRACKS = ['bay', 'sea'];
const STATUSES: Status[] = ['playing', 'won', 'lost'];
const SHIP_BITS = 3;

const Tag = { Boat: 0, Look: 1, Sighting: 2, Repair: 3, Golden: 4, Find: 5, Cup: 6, Admiral: 7 } as const;
type Tag = (typeof Tag)[keyof typeof Tag];
const TAG_BITS = 3;
const GUESS_BITS = 4; // 1 to 15 guesses; 0 means more, written after
const BOAT_BITS = 5;
const SIGHTING_BITS = 5;

// The settings a save code carries (the rest are per-device helpers that start fresh).
export type SavedPrefs = Pick<Prefs, 'look' | 'descriptions' | 'carry' | 'notesTip' | 'winsSeen'>;
// games: the daily games whose rows the code keeps (see recentGames), by GameKey.
export type SaveBundle = { record: PlayerRecord; prefs: SavedPrefs | null; games: Record<string, GameState> };

// The rows of the last week's games ride along, so this week can still be reviewed after a restore.
export const RECENT_DAYS = 7;
export function recentGames(games: Record<string, GameState>, today: string): Record<string, GameState> {
  const now = dayNumber(today);
  return Object.fromEntries(Object.entries(games).filter(([key, g]) => {
    const age = now - dayNumber(g.dateKey);
    return MODES.includes(g.mode as DailyMode) && key === `${g.dateKey}:${g.mode}` && age >= 0 && age < RECENT_DAYS;
  }));
}
// skipped: anything the code couldn't hold (a kind it doesn't know), so the caller can say so.
export type Packed = { code: string; skipped: string[] };

// ---------- days ----------
const DAY_MS = 86_400_000;
const EPOCH = Date.UTC(2026, 0, 1);
const dayNumber = (dateKey: string) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY_MS);
};
const dateOf = (n: number) => new Date(EPOCH + n * DAY_MS).toISOString().slice(0, 10);

// A game (or none), written relative to the event's day: usually the same day, so a few bits.
function writeGame(w: BitWriter, game: string | null, day: number) {
  w.flag(!!game);
  if (!game) return;
  const [dateKey, mode] = game.split(':');
  w.signed(dayNumber(dateKey) - day).bits(MODES.indexOf(mode as DailyMode), 1);
}
function readGame(r: BitReader, day: number): string | null {
  if (!r.flag()) return null;
  const date = dateOf(day + r.signed());
  return `${date}:${MODES[r.bits(1)]}`;
}

// ---------- packing ----------
type Event = { day: number; tag: Tag; write: (w: BitWriter, day: number) => void };
type Slot = { results: Partial<Record<DailyMode, DayResult>>; events: Event[] };

export function packSave({ record, prefs, games }: SaveBundle): Packed {
  const skipped: string[] = [];
  const events: Event[] = [];
  const add = (on: string, tag: Tag, write: Event['write']) => events.push({ day: dayNumber(on), tag, write });
  const index = <T>(list: T[], value: T, what: string) => {
    const i = list.indexOf(value);
    if (i < 0) skipped.push(what);
    return i;
  };

  const results: DayResult[] = [];
  for (const [key, r] of Object.entries(record.results)) {
    if (!MODES.includes(r.mode) || key !== `${r.dateKey}:${r.mode}`) skipped.push(`result ${key}`);
    else results.push(r);
  }
  for (const [kind, on] of Object.entries(record.boats)) {
    const i = index(BOATS, kind, `boat ${kind}`);
    if (i >= 0) add(on, Tag.Boat, (w) => w.bits(i, BOAT_BITS));
  }
  for (const [step, { on, by }] of Object.entries(record.looks)) {
    const [kind, look] = step.split(':');
    const i = index(BOATS, kind, `look ${step}`), l = index(STEP_LOOKS, look as StepLook, `look ${step}`);
    if (i >= 0 && l >= 0) add(on, Tag.Look, (w, day) => { w.bits(i, BOAT_BITS).bits(l, 2); writeGame(w, by || null, day); });
  }
  for (const kind of Object.keys(record.sightings) as SightingKind[]) {
    const k = index(SIGHTINGS, kind, `sighting ${kind}`);
    if (k < 0) continue;
    for (const s of record.sightings[kind]) add(s.on, Tag.Sighting, (w, day) => { w.bits(k, SIGHTING_BITS); writeGame(w, s.game, day); });
  }
  for (const rep of record.repairs) {
    if (!rep.days.length) { skipped.push('a repair with no days'); continue; }
    add(rep.on ?? rep.days[0], Tag.Repair, (w, day) => {
      w.flag(rep.on === null).count(rep.cost.ones).count(rep.cost.threes).count(rep.days.length);
      for (const d of rep.days) w.signed(dayNumber(d) - day);
    });
  }
  for (const g of record.golden) add(g.on, Tag.Golden, (w, day) => writeGame(w, g.game, day));
  for (const metal of ['gold', 'silver'] as const) {
    const on = record.finds[metal];
    if (on) add(on, Tag.Find, (w) => w.flag(metal === 'silver'));
  }
  for (const [key, { on, by }] of Object.entries(record.cups)) {
    const [track, year] = key.split(':');
    const t = index(CUP_TRACKS, track, `cup ${key}`);
    if (t >= 0 && Number(year) >= 1) add(on, Tag.Cup, (w, day) => { w.bits(t, 1).count(Number(year) - 1); writeGame(w, by || null, day); });
  }
  if (record.admiral) add(record.admiral, Tag.Admiral, () => {});

  const slots = new Map<number, Slot>();
  const slot = (day: number) => slots.get(day) ?? slots.set(day, { results: {}, events: [] }).get(day)!;
  for (const r of results) slot(dayNumber(r.dateKey)).results[r.mode] = r;
  for (const e of events) slot(e.day).events.push(e); // same-day events keep the order they were added in
  const days = [...slots.keys()];
  const first = days.length ? Math.min(...days) : 0;
  const span = days.length ? Math.max(...days) - first + 1 : 0;
  const w = new BitWriter();
  w.signed(first).count(span);
  for (let day = first; day < first + span; day++) {
    const { results: games, events: happened } = slots.get(day) ?? { results: {}, events: [] };
    for (const mode of MODES) {
      const r = games[mode];
      w.flag(!!r);
      if (r) writeResult(w, r, day);
    }
    w.flag(happened.length > 0);
    if (!happened.length) continue;
    w.count(happened.length - 1);
    for (const e of happened) { w.bits(e.tag, TAG_BITS); e.write(w, day); }
  }
  for (const kind of BOATS) {
    const look = record.sailsIn[kind];
    w.flag(look !== undefined);
    if (look !== undefined) w.bits(Math.max(0, index(SAIL_LOOKS, look, `sails ${kind}`)), 3);
  }
  for (const kind of Object.keys(record.sailsIn)) if (!BOATS.includes(kind)) skipped.push(`sails ${kind}`);
  w.count(record.added.ones).count(record.added.threes).count(record.added.spyglasses);
  w.flag(prefs !== null);
  if (prefs) {
    w.bits(Math.max(0, LOOKS.indexOf(prefs.look)), 2).bits(Math.max(0, DESCRIPTIONS.indexOf(prefs.descriptions)), 2)
      .flag(prefs.carry).flag(prefs.notesTip).count(prefs.winsSeen);
  }
  const kept = Object.values(games).filter((g) => {
    const fits = MODES.includes(g.mode as DailyMode) && [...g.guesses.flat(), ...g.ruledOut].every((ship) => ship >= 0 && ship < 1 << SHIP_BITS);
    if (!fits) skipped.push(`game ${g.dateKey}:${g.mode}`);
    return fits;
  });
  w.count(kept.length);
  for (const g of kept) writeGameRows(w, g, first);
  const body = toLetters(w.finish());
  return { code: SAVE_CODE_PREFIX + body + checkLetters(body), skipped };
}

// Most results are "won in N, nothing else": a won bit, the guesses, and one bit saying nothing more.
function writeResult(w: BitWriter, r: DayResult, day: number) {
  w.flag(r.status === 'won');
  const big = r.guesses < 1 || r.guesses >= 1 << GUESS_BITS;
  w.bits(big ? 0 : r.guesses, GUESS_BITS);
  if (big) w.count(r.guesses);
  const late = dayNumber(r.playedOn) - day;
  const more = r.rounds !== 1 || r.hints !== 0 || late !== 0 || r.spyglasses !== undefined || r.spyglassPoints !== undefined;
  w.flag(more);
  if (!more) return;
  w.count(r.rounds).count(r.hints).signed(late);
  w.flag(r.spyglasses !== undefined);
  if (r.spyglasses !== undefined) w.count(r.spyglasses);
  w.flag(r.spyglassPoints !== undefined);
  if (r.spyglassPoints !== undefined) w.count(r.spyglassPoints);
}

// A game's rows and what changes them (hints, spyglasses, Replay, Keep trying). The feedback isn't stored: it's
// scored again from the day's answer. Notes and long-press marks are left out (they start fresh).
function writeGameRows(w: BitWriter, g: GameState, first: number) {
  w.signed(dayNumber(g.dateKey) - first).bits(MODES.indexOf(g.mode as DailyMode), 1)
    .bits(STATUSES.indexOf(g.status), 2).flag(g.revealed).count(g.guesses.length);
  for (const row of g.guesses) for (const ship of row) w.bits(ship, SHIP_BITS);
  w.count(g.hintsUsed).count(g.ruledOut.length);
  for (const ship of g.ruledOut) w.bits(ship, SHIP_BITS);
  w.count(g.rounds).count(g.earlierGuesses).count(g.spyglasses).count(g.spyglassPoints);
  const locked = g.locked.some((ship) => ship !== null);
  w.flag(locked);
  if (locked) for (const ship of g.locked) { w.flag(ship !== null); if (ship !== null) w.bits(ship, SHIP_BITS); }
  w.count(g.tries?.length ?? 0);
  for (const row of g.tries ?? []) w.count(row);
  // When each hint came (Training): a flag for games saved before this was kept, then each hint.
  w.flag(g.hintLog !== undefined);
  if (g.hintLog) {
    w.count(g.hintLog.length);
    for (const h of g.hintLog) {
      w.flag(h.kind === 'pinned').bits(h.ship, SHIP_BITS).count(h.row);
      if (h.kind === 'pinned') w.count(h.spot);
    }
  }
}

function readGameRows(r: BitReader, first: number): GameState {
  const dateKey = dateOf(first + r.signed());
  const mode = MODES[r.bits(1)];
  const slots = GAME_MODES[mode].slots;
  const status = pick(STATUSES, r.bits(2));
  const revealed = r.flag();
  const ship = () => { const s = r.bits(SHIP_BITS); if (s >= GAME_MODES[mode].ships) throw new Error(`no ship ${s}`); return s as Ship; };
  const guesses = Array.from({ length: r.count() }, () => Array.from({ length: slots }, ship));
  const hintsUsed = r.count();
  const ruledOut = Array.from({ length: r.count() }, ship);
  const rounds = r.count(), earlierGuesses = r.count(), spyglasses = r.count(), spyglassPoints = r.count();
  const locked: (Ship | null)[] = r.flag() ? Array.from({ length: slots }, () => (r.flag() ? ship() : null)) : Array(slots).fill(null);
  const tries = Array.from({ length: r.count() }, () => r.count());
  const { code } = puzzleForDate(dateKey, mode);
  const game: GameState = {
    ...newGame(dateKey, mode, ruledOut),
    guesses, feedback: guesses.map((g) => ({ ...score(g, code), spots: scoreSpots(g, code) })),
    current: locked.slice(), status, answer: status === 'playing' ? null : code, revealed,
    hintsUsed, rounds, earlierGuesses, spyglasses, spyglassPoints, locked,
  };
  if (tries.length) game.tries = tries;
  if (r.flag()) {
    game.hintLog = Array.from({ length: r.count() }, (): HintUse => {
      const pinned = r.flag(), hinted = ship(), row = r.count();
      return pinned ? { kind: 'pinned', ship: hinted, row, spot: r.count() } : { kind: 'out', ship: hinted, row };
    });
  }
  return game;
}

// ---------- unpacking ----------
export class SaveCodeError extends Error {}

export function unpackSave(text: string): SaveBundle {
  const code = text.replace(/\s+/g, '');
  if (!code.startsWith(SAVE_CODE_PREFIX)) throw new SaveCodeError("This doesn't look like a Fleet in the Fog save code.");
  const body = code.slice(SAVE_CODE_PREFIX.length, -2);
  if (code.length < SAVE_CODE_PREFIX.length + 3 || checkLetters(body) !== code.slice(-2)) {
    throw new SaveCodeError('This save code is incomplete or has a typo. Try copying it again.');
  }
  try {
    return readBundle(new BitReader(fromLetters(body)));
  } catch {
    throw new SaveCodeError("This save code couldn't be read.");
  }
}

function readBundle(r: BitReader): SaveBundle {
  const record = emptyRecord();
  const first = r.signed();
  const span = r.count();
  for (let day = first; day < first + span; day++) {
    const on = dateOf(day);
    for (const mode of MODES) if (r.flag()) record.results[`${on}:${mode}`] = readResult(r, on, mode, day);
    if (!r.flag()) continue;
    const count = r.count() + 1;
    for (let n = 0; n < count; n++) readEvent(r, record, on, day);
  }
  for (const kind of BOATS) if (r.flag()) record.sailsIn[kind] = pick(SAIL_LOOKS, r.bits(3));
  record.added = { ones: r.count(), threes: r.count(), spyglasses: r.count() };
  const prefs: SavedPrefs | null = r.flag()
    ? { look: pick(LOOKS, r.bits(2)), descriptions: pick(DESCRIPTIONS, r.bits(2)), carry: r.flag(), notesTip: r.flag(), winsSeen: r.count() }
    : null;
  const games: Record<string, GameState> = {};
  for (let n = r.count(); n > 0; n--) {
    const g = readGameRows(r, first);
    games[`${g.dateKey}:${g.mode}`] = g;
  }
  return { record, prefs, games };
}

function readEvent(r: BitReader, record: PlayerRecord, on: string, day: number) {
  const tag = r.bits(TAG_BITS) as Tag;
  switch (tag) {
    case Tag.Boat: record.boats[pick(BOATS, r.bits(BOAT_BITS))] = on; break;
    case Tag.Look: {
      const kind = pick(BOATS, r.bits(BOAT_BITS)), look = pick(STEP_LOOKS, r.bits(2));
      record.looks[`${kind}:${look}`] = { on, by: readGame(r, day) ?? '' };
      break;
    }
    case Tag.Sighting: {
      const kind = pick(SIGHTINGS, r.bits(SIGHTING_BITS));
      record.sightings[kind].push({ game: readGame(r, day), on });
      break;
    }
    case Tag.Repair: {
      const noDate = r.flag();
      const cost = { ones: r.count(), threes: r.count() };
      const days = Array.from({ length: r.count() }, () => dateOf(day + r.signed()));
      record.repairs.push({ on: noDate ? null : on, days, cost });
      break;
    }
    case Tag.Golden: record.golden.push({ on, game: readGame(r, day) }); break;
    case Tag.Find: record.finds[r.flag() ? 'silver' : 'gold'] = on; break;
    case Tag.Cup: {
      const track = pick(CUP_TRACKS, r.bits(1)), year = r.count() + 1;
      record.cups[`${track}:${year}`] = { on, by: readGame(r, day) ?? '' };
      break;
    }
    case Tag.Admiral: record.admiral = on; break;
    default: throw new Error(`unknown event ${tag}`);
  }
}

function readResult(r: BitReader, dateKey: string, mode: DailyMode, day: number): DayResult {
  const status = r.flag() ? 'won' : 'lost';
  const small = r.bits(GUESS_BITS);
  const guesses = small || r.count();
  const res: DayResult = { dateKey, mode, status, guesses, rounds: 1, hints: 0, playedOn: dateKey };
  if (!r.flag()) return res;
  res.rounds = r.count();
  res.hints = r.count();
  res.playedOn = dateOf(day + r.signed());
  if (r.flag()) res.spyglasses = r.count();
  if (r.flag()) res.spyglassPoints = r.count();
  return res;
}

function pick<T>(list: T[], i: number): T {
  if (i >= list.length) throw new Error(`no entry ${i}`);
  return list[i];
}

// Two letters from a hash of the rest: a code cut short or with one letter changed almost never still matches.
function checkLetters(body: string): string {
  const h = hashString(body) & 0xfff;
  return toLetters(Uint8Array.from([h >> 4, (h & 0xf) << 4])).slice(0, 2);
}
