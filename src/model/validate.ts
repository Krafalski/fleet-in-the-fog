// Checks for saved data. TypeScript checks our own code, but not what comes back from storage or the server:
// a save from an older version, a half-written one, or one edited by hand. These checks look at a saved value and
// say what's wrong with it, in words. They change nothing.
//
// The v1 checks (checkSaved) are used when an old save is moved (data/migrate.ts); the v2 checks (checkFact, at the
// bottom) every time a save is read (data/record.ts).
//
//   checkSaved('fog:results', value)  →  []                        (fine)
//                                     →  ['2026-11-31:easy: dateKey is not a real day']
import type { BadgeKind, CreatureKind, DailyMode, ExtraKind, Mode } from './ids';
import { TREASURE_KINDS } from './ids';
import type { BoatLook, StepLook } from './fleet';
import type { NoteFlag } from './game';
import type { Descriptions, Look } from './settings';
import type { PlaneBoard } from './player';

// ---------- the known names (each list is checked against its type: add a kind and TypeScript asks for it here) ----------
const BADGE_KINDS: Record<BadgeKind, true> = {
  paper: true, kayak: true, rowboat: true, canoe: true, raft: true, gondola: true, outrigger: true, houseboat: true,
  catamaran: true, ferry: true, lightship: true, paddle: true, cargo: true, longship: true, pirate: true,
  icebreaker: true, submarine: true, tallship: true, liner: true, galleon: true, ghost: true,
};
// Boats saved in the fleet also include the dark ghost ship (from an Open Sea loss), which is a badge but not a drawing.
const SAVED_BOATS = new Set<string>([...Object.keys(BADGE_KINDS), 'ghostDark']);
const EXTRA_KINDS: Record<ExtraKind, true> = { barnacle: true, starfish: true, sanddollar: true, lobster: true, bluelobster: true, walrus: true, pinkwalrus: true, urchin: true, coralurchin: true, buttercupurchin: true, orca: true };
const STEP_LOOKS: Record<StepLook, true> = { color: true, sea: true, gold: true, jewel: true };
const BOAT_LOOKS: Record<BoatLook, true> = { color: true, locked: true, sea: true, gold: true, jewel: true, year2: true, year3: true, night: true };
const DAILY_MODES: Record<DailyMode, true> = { easy: true, hard: true, 'easy-noon': true, 'hard-noon': true };
const MODES: Record<Mode, true> = { easy: true, hard: true, 'easy-noon': true, 'hard-noon': true, practice: true };
const NOTE_FLAGS: Record<NoteFlag, true> = { exact: true, near: true, no: true, moved: true };
const LOOKS: Record<Look, true> = { light: true, dark: true, storm: true, auto: true, poster: true };
const DESCRIPTIONS: Record<Descriptions, true> = { auto: true, on: true, off: true };
const PLANE_BOARDS: Record<PlaneBoard, true> = { bay: true, sea: true, 'practice-bay': true, 'practice-sea': true };
// Every creature, so a new one can't be forgotten: the practice chest's check uses it.
export const CREATURE_KINDS: Record<CreatureKind, true> = {
  seal: true, dolphin: true, shark: true, whale: true, manta: true, octopus: true, nautilus: true, squid: true, beluga: true,
  nessie: true, turtle: true, medic: true, crab: true, hermit: true, barnacle: true, starfish: true, sanddollar: true,
  lobster: true, bluelobster: true, walrus: true, pinkwalrus: true, seahorse: true,
  babyturtle: true, sailfish: true, narwhal: true, jellyfish: true, dumbo: true, anglerfish: true, sunfish: true, seadragon: true, whaleshark: true, humpback: true, puffer: true,
  urchin: true, coralurchin: true, buttercupurchin: true, orca: true,
};
const SHIPS = 6; // ships are numbers 0-5

// ---------- the small pieces ----------
const MENTOR_FIELDS = ['on', 'fleetsLeft', 'known', 'sure', 'out'];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isShip = (v: unknown): v is number => isCount(v) && v < SHIPS;
const known = (list: Record<string, true>) => (v: unknown): v is string => typeof v === 'string' && Object.hasOwn(list, v);

// A real calendar day, 'YYYY-MM-DD'.
export function isDateKey(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
// '<DateKey>:easy' or '<DateKey>:hard'.
export function isGameKey(v: unknown): v is string {
  if (typeof v !== 'string') return false;
  const [day, mode, extra] = v.split(':');
  return extra === undefined && isDateKey(day) && known(DAILY_MODES)(mode);
}
// '<BadgeKind>:<StepLook>'.
export function isStepKey(v: unknown): v is string {
  if (typeof v !== 'string') return false;
  const [kind, look, extra] = v.split(':');
  return extra === undefined && known(BADGE_KINDS)(kind) && known(STEP_LOOKS)(look);
}

// A little helper that collects what's wrong, with where it is.
type Problems = string[];
const say = (out: Problems, where: string, what: string) => { out.push(where ? `${where}: ${what}` : what); };

function checkList(out: Problems, where: string, v: unknown, item: (x: unknown) => boolean, what: string) {
  if (!Array.isArray(v)) return say(out, where, 'is not a list');
  v.forEach((x, i) => { if (!item(x)) say(out, `${where}[${i}]`, `is not ${what}`); });
}
function checkMap(out: Problems, where: string, v: unknown, key: (k: string) => boolean, keyWhat: string, value: (x: unknown) => boolean, valueWhat: string) {
  if (!isObject(v)) return say(out, where, 'is not an object');
  for (const [k, x] of Object.entries(v)) {
    if (!key(k)) say(out, where, `"${k}" is not ${keyWhat}`);
    else if (!value(x)) say(out, `${where}.${k}`, `is not ${valueWhat}`);
  }
}

// ---------- the saved shapes, as they are today (docs/DATA-MODEL.md, Part 3, C and D) ----------

// One finished game in the Harbor log. `key` is the GameKey it's saved under (they must agree).
export function checkDayResult(v: unknown, key = ''): Problems {
  const out: Problems = [];
  if (!isObject(v)) return [`${key || 'result'}: is not an object`];
  const where = key;
  if (!isDateKey(v.dateKey)) say(out, where, 'dateKey is not a real day');
  if (!known(DAILY_MODES)(v.mode)) say(out, where, 'mode is not easy or hard');
  if (key && isDateKey(v.dateKey) && `${v.dateKey}:${v.mode}` !== key) say(out, where, 'is saved under the wrong game');
  if (v.status !== 'won' && v.status !== 'lost') say(out, where, 'status is not won or lost');
  if (!isCount(v.guesses) || v.guesses < 1) say(out, where, 'guesses is not a count of 1 or more');
  if (!isCount(v.rounds) || v.rounds < 1) say(out, where, 'rounds is not a count of 1 or more');
  if (!isCount(v.hints)) say(out, where, 'hints is not a count');
  if (!isDateKey(v.playedOn)) say(out, where, 'playedOn is not a real day');
  else if (isDateKey(v.dateKey) && v.playedOn < v.dateKey) say(out, where, 'was played before its own day');
  if (v.spyglasses !== undefined && !isCount(v.spyglasses)) say(out, where, 'spyglasses is not a count');
  if (v.spyglassPoints !== undefined && !isCount(v.spyglassPoints)) say(out, where, 'spyglassPoints is not a count');
  return out;
}

// fog:results, every finished game.
export function checkResults(v: unknown): Problems {
  if (!isObject(v)) return ['results: is not an object'];
  const out: Problems = [];
  for (const [key, r] of Object.entries(v)) {
    if (!isGameKey(key)) say(out, 'results', `"${key}" is not a game (day:easy or day:hard)`);
    else out.push(...checkDayResult(r, key));
  }
  return out;
}

// Practice's spots (rules/practice.ts: 4 to 8).
const isSpots = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 4 && (v as number) <= 8;

// A game in progress (fog:game:<GameKey>, fog:practice). Older saves may lack the newer
// fields (the game fills them in from a fresh board), so only fields that are there are checked, except the core.
export function checkGameState(v: unknown): Problems {
  if (!isObject(v)) return ['game: is not an object'];
  const out: Problems = [];
  const w = 'game';
  const day = typeof v.dateKey === 'string' ? v.dateKey : '';
  if (!day.startsWith('practice-') && !isDateKey(day)) say(out, w, 'dateKey is not a day (or a practice key)');
  if (!known(MODES)(v.mode)) say(out, w, 'mode is not a known mode');
  if (!Array.isArray(v.guesses) || !v.guesses.every((row) => Array.isArray(row) && row.every(isShip))) say(out, w, 'guesses is not a list of rows of ships');
  if (!Array.isArray(v.feedback)) say(out, w, 'feedback is not a list');
  else if (Array.isArray(v.guesses) && v.feedback.length !== v.guesses.length) say(out, w, 'feedback and guesses have different lengths');
  else v.feedback.forEach((f, i) => { if (!isObject(f) || !isCount(f.exact) || !isCount(f.near)) say(out, `${w}.feedback[${i}]`, 'is not a mark'); });
  if (v.status !== 'playing' && v.status !== 'won' && v.status !== 'lost') say(out, w, 'status is not playing, won or lost');
  if (v.current !== undefined && !(Array.isArray(v.current) && v.current.every((s) => s === null || isShip(s)))) say(out, w, 'current is not a row');
  if (v.ruledOut !== undefined) checkList(out, `${w}.ruledOut`, v.ruledOut, isShip, 'a ship');
  if (v.hintsUsed !== undefined && !isCount(v.hintsUsed)) say(out, w, 'hintsUsed is not a count');
  if (v.answer !== undefined && v.answer !== null && !(Array.isArray(v.answer) && v.answer.every(isShip))) say(out, w, 'answer is not a row of ships');
  if (v.rounds !== undefined && !(isCount(v.rounds) && v.rounds >= 1)) say(out, w, 'rounds is not a count of 1 or more');
  if (v.earlierGuesses !== undefined && !isCount(v.earlierGuesses)) say(out, w, 'earlierGuesses is not a count');
  if (v.spyglasses !== undefined && !isCount(v.spyglasses)) say(out, w, 'spyglasses is not a count');
  if (v.spyglassPoints !== undefined && !isCount(v.spyglassPoints)) say(out, w, 'spyglassPoints is not a count');
  if (v.tries !== undefined) checkList(out, `${w}.tries`, v.tries, isCount, 'a row number');
  if (v.hintLog !== undefined) checkList(out, `${w}.hintLog`, v.hintLog, (h) => isObject(h) && isCount(h.row) && isShip(h.ship)
    && (h.kind === 'out' || (h.kind === 'pinned' && isCount(h.spot))), 'a hint: { kind, ship, row }');
  if (v.slots !== undefined && !isSpots(v.slots)) say(out, w, 'slots is not 4 to 8 spots');
  if (v.endedOn !== undefined && !isDateKey(v.endedOn)) say(out, w, 'endedOn is not a day');
  if (v.mentored !== undefined && v.mentored !== true) say(out, w, 'mentored is not true');
  if (v.notes !== undefined) checkMap(out, `${w}.notes`, v.notes, (k) => /^\d+:\d+$/.test(k), 'a row:spot', known(NOTE_FLAGS), 'a note flag');
  if (v.markedOut !== undefined) checkList(out, `${w}.markedOut`, v.markedOut, isShip, 'a ship');
  if (v.markedIn !== undefined) checkList(out, `${w}.markedIn`, v.markedIn, isShip, 'a ship');
  return out;
}

const dayOrNull = (where: string) => (v: unknown): Problems => (v === null || isDateKey(v) ? [] : [`${where}: is not a day`]);
const dayList = (where: string) => (v: unknown): Problems => { const o: Problems = []; checkList(o, where, v, isDateKey, 'a day'); return o; };
const gameList = (where: string) => (v: unknown): Problems => { const o: Problems = []; checkList(o, where, v, isGameKey, 'a game'); return o; };
const stock = (where: string) => (v: unknown): Problems =>
  (isObject(v) && isCount(v.ones) && isCount(v.threes) ? [] : [`${where}: is not { ones, threes }`]);

// Every key the game saves today, by its name after the store prefix ('fog:' or 'fog-test:').
// Each check gets the parsed value and returns what's wrong with it ([] = fine).
const CHECKS: Record<string, (v: unknown) => Problems> = {
  // The setup a new practice game uses (rules/practice.ts): marks and spots.
  'practice-setup': (v) => (isObject(v) && typeof v.perSpot === 'boolean' && isSpots(v.slots) && (v.perSpot || v.slots <= 6) ? [] : ['practice-setup: is not { perSpot, slots } (4 to 8 spots; 4 to 6 with totals)']),
  results: checkResults,
  badges: (v) => { const o: Problems = []; checkMap(o, 'badges', v, (k) => SAVED_BOATS.has(k), 'a boat', isDateKey, 'a day'); return o; },
  boatLooks: (v) => { const o: Problems = []; checkMap(o, 'boatLooks', v, isStepKey, 'a boat look', isDateKey, 'a day'); return o; },
  // The game that earned each look. Looks handed out on load (the catch-up) are saved with '' (no game).
  boatLooksBy: (v) => { const o: Problems = []; checkMap(o, 'boatLooksBy', v, isStepKey, 'a boat look', (x) => x === '' || isGameKey(x), 'a game'); return o; },
  looks: (v) => { const o: Problems = []; checkMap(o, 'looks', v, (k) => SAVED_BOATS.has(k), 'a boat', known(BOAT_LOOKS), 'a look'); return o; },
  trophy: dayOrNull('trophy'),
  compass: dayOrNull('compass'),
  compassSilver: dayOrNull('compassSilver'),
  albatross: dayOrNull('albatross'),           // older saves: only the first one
  albatrosses: dayList('albatrosses'),
  nautilus: dayList('nautilus'),
  crab: dayList('crab'),
  hermit: gameList('hermit'),
  extras: (v) => { const o: Problems = []; checkMap(o, 'extras', v, known(EXTRA_KINDS), 'a rare sighting', (x) => Array.isArray(x) && x.every(isGameKey), 'a list of games'); return o; },
  repairs: (v) => (isObject(v) && isCount(v.usedOnes) && isCount(v.usedThrees) && Array.isArray(v.days) && v.days.every(isDateKey)
    ? [] : ['repairs: is not { usedOnes, usedThrees, days }']),
  'repairs-added': stock('repairs-added'),
  spyglass: (v) => (isObject(v) && isCount(v.added) && Array.isArray(v.used)
    && v.used.every((u) => isObject(u) && isDateKey(u.day) && known(DAILY_MODES)(u.mode))
    ? [] : ['spyglass: is not { added, used: [{ day, mode }] }']),
  planeFlights: (v) => { const o: Problems = []; checkMap(o, 'planeFlights', v, known(PLANE_BOARDS), 'a board', isCount, 'a count'); return o; },
  chest: (v) => { const o: Problems = []; checkMap(o, 'chest', v, isGameKey, 'a game', (x) => Array.isArray(x) && x.every((t) => (TREASURE_KINDS as readonly unknown[]).includes(t)), 'a list of treasures'); return o; },
  // The practice chest (data/practiceChest.ts): "easy:whale" → { score, on }, the win that first brought it.
  practiceAnimals: (v) => {
    const o: Problems = [];
    const isFindKey = (k: string) => { const [harbor, kind] = k.split(':'); return (harbor === 'easy' || harbor === 'hard') && known(CREATURE_KINDS)(kind); };
    checkMap(o, 'practiceAnimals', v, isFindKey, 'a practice animal', (x) => isObject(x) && isCount(x.score) && x.score > 0 && isDateKey(x.on), '{ score, on }');
    return o;
  },
  planeChoice: (v) => (v === 'on' || v === 'off' ? [] : ['planeChoice: is not on or off']),
  // Settings are read on top of the defaults, so any field may be missing; the ones that are there must fit.
  prefs: (v) => {
    if (!isObject(v)) return ['prefs: is not an object'];
    const o: Problems = [];
    if (v.carry !== undefined && typeof v.carry !== 'boolean') say(o, 'prefs', 'carry is not true or false');
    // practice (the Practice size last used) was dropped: an old save that still has it is fine, and it's ignored.
    if (v.notesTip !== undefined && typeof v.notesTip !== 'boolean') say(o, 'prefs', 'notesTip is not true or false');
    if (v.animalMoves !== undefined && typeof v.animalMoves !== 'boolean') say(o, 'prefs', 'animalMoves is not true or false');
    if (v.posterUnlocked !== undefined && typeof v.posterUnlocked !== 'boolean') say(o, 'prefs', 'posterUnlocked is not true or false');
    if (v.mentor !== undefined && !(isObject(v.mentor) && MENTOR_FIELDS.every((f) => typeof (v.mentor as Record<string, unknown>)[f] === 'boolean')))
      say(o, 'prefs', 'mentor is not on, fleetsLeft, known, sure and out, each true or false');
    if (v.flagFill !== undefined && typeof v.flagFill !== 'boolean') say(o, 'prefs', 'flagFill is not true or false');
    if (v.look !== undefined && !known(LOOKS)(v.look)) say(o, 'prefs', 'look is not light, dark, storm, auto or poster');
    if (v.shareKeyFor !== undefined && typeof v.shareKeyFor !== 'string') say(o, 'prefs', 'shareKeyFor is not text');
    if (v.descriptions !== undefined && !known(DESCRIPTIONS)(v.descriptions)) say(o, 'prefs', 'descriptions is not auto, on or off');
    if (v.winsSeen !== undefined && !isCount(v.winsSeen)) say(o, 'prefs', 'winsSeen is not a count');
    if (v.trainingWelcome !== undefined && !isCount(v.trainingWelcome)) say(o, 'prefs', 'trainingWelcome is not a count');
    if (v.harborTips !== undefined && !(isObject(v.harborTips) && typeof v.harborTips.since === 'string' && Array.isArray(v.harborTips.taught)
      && v.harborTips.taught.every((k: unknown) => typeof k === 'string') && typeof v.harborTips.anyTap === 'boolean')) say(o, 'prefs', 'harborTips is not { since, taught, anyTap }');
    return o;
  },
  // Older saves, read once and carried over (see readBoatLooks in data/api.ts).
  years: (v) => { const o: Problems = []; checkMap(o, 'years', v, (k) => SAVED_BOATS.has(k), 'a boat', (x) => isCount(x) && x >= 1 && x <= 3, 'a year 1-3'); return o; },
  yearsOn: (v) => { const o: Problems = []; checkMap(o, 'yearsOn', v, (k) => SAVED_BOATS.has(k), 'a boat', isDateKey, 'a day'); return o; },
};

// The kind of thing a full storage key names: 'fog:results' → 'results', 'fog:game:2026-11-30:easy' → 'game'.
export function savedKind(key: string): string | null {
  const m = /^fog(?:-test|-trial)?:(.+)$/.exec(key);
  if (!m) return null;
  const rest = m[1];
  if (rest.startsWith('game:')) return isGameKey(rest.slice(5)) ? 'game' : null;
  if (rest === 'practice') return 'game'; // the one practice save
  // The old practice saves (one per size): the game removes them when it starts (data/api.ts).
  if (rest === 'practice-easy' || rest === 'practice-hard') return 'retired';
  return rest;
}

// What's wrong with one saved value (already parsed from JSON). [] = fine.
// An unknown key is reported too, so nothing can be saved without a check.
export function checkSaved(key: string, value: unknown): Problems {
  const kind = savedKind(key);
  if (kind === null) return [`${key}: is not a game key`];
  if (kind === 'retired') return []; // about to be removed: nothing to check
  if (kind === 'game') return checkGameState(value).map((p) => `${key} ${p}`);
  const check = CHECKS[kind];
  if (!check) return [`${key}: is not a known kind of save`];
  return check(value);
}

// The same, for the text as it's stored (localStorage, or a field of the player's hash on Reddit).
export function checkSavedText(key: string, text: string): Problems {
  let value: unknown;
  try { value = JSON.parse(text); } catch { return [`${key}: is not valid JSON`]; }
  return checkSaved(key, value);
}

// ---------- the save layout from v2 on: one fact per key (docs/DATA-MODEL.md, Part 6) ----------
// Keys look like 'v2:<kind>:<id>' (after the store's own prefix). Each check gets the id and the parsed value.

const SIGHTING_KINDS: Record<string, true> = { albatross: true, nautilus: true, crab: true, hermit: true, ...EXTRA_KINDS };
const isOn = (v: unknown) => isObject(v) && isDateKey(v.on);
const isCupKey = (id: string) => /^(bay|sea):[12]$/.test(id); // rules/cups.ts: cupKey
const isStock = (v: unknown) => isObject(v) && isCount(v.ones) && isCount(v.threes);

const FACT_CHECKS: Record<string, (id: string, v: unknown) => Problems> = {
  result: (id, v) => (isGameKey(id) ? checkDayResult(v, id) : [`result ${id}: is not a game`]),
  boat: (id, v) => (!SAVED_BOATS.has(id) ? [`boat ${id}: is not a boat`] : isOn(v) ? [] : [`boat ${id}: is not { on: day }`]),
  look: (id, v) => (!isStepKey(id) ? [`look ${id}: is not a boat look`]
    : isOn(v) && isObject(v) && (v.by === '' || isGameKey(v.by)) ? [] : [`look ${id}: is not { on: day, by: game or '' }`]),
  admiral: (id, v) => (id === '' && isOn(v) ? [] : ['admiral: is not { on: day }']),
  cup: (id, v) => (!isCupKey(id) ? [`cup ${id}: is not a cup`]
    : isOn(v) && isObject(v) && (v.by === '' || isGameKey(v.by)) ? [] : [`cup ${id}: is not { on: day, by: game or '' }`]),
  // sighting:<kind>:<slot>. The slot is what stops one moment counting twice: the game (a lobster), the puzzle day
  // (a crab), or 'old-<n>' for one moved from an older save.
  sighting: (id, v) => {
    const [kind, ...slot] = id.split(':');
    if (!Object.hasOwn(SIGHTING_KINDS, kind) || !slot.length) return [`sighting ${id}: is not a known sighting`];
    return isOn(v) && isObject(v) && (v.game === null || isGameKey(v.game)) ? [] : [`sighting ${id}: is not { game, on }`];
  },
  repair: (id, v) => (isObject(v) && (v.on === null || isDateKey(v.on)) && Array.isArray(v.days) && v.days.length > 0 && v.days.every(isDateKey) && isStock(v.cost)
    ? [] : [`repair ${id}: is not { on, days, cost }`]),
  golden: (id, v) => (isOn(v) && isObject(v) && (v.game === null || isGameKey(v.game)) ? [] : [`golden ${id}: is not { on, game }`]),
  find: (id, v) => ((id === 'gold' || id === 'silver') && isOn(v) ? [] : [`find ${id}: is not a compass { on: day }`]),
  sails: (id, v) => (SAVED_BOATS.has(id) && known(BOAT_LOOKS)(v) ? [] : [`sails ${id}: is not a boat and a look`]),
  added: (id, v) => (id === '' && isStock(v) && isObject(v) && isCount(v.spyglasses) ? [] : ['added: is not { ones, threes, spyglasses }']),
  moved: (id, v) => (id === '' && isObject(v) && v.version === 2 ? [] : ['moved: is not { version: 2 }']),
};

// 'v2:result:2026-11-30:easy' → { kind: 'result', id: '2026-11-30:easy' }; null if it isn't a v2 key.
export function factKey(key: string): { kind: string; id: string } | null {
  const m = /^v2:([a-z]+)(?::(.*))?$/.exec(key);
  return m ? { kind: m[1], id: m[2] ?? '' } : null;
}

// What's wrong with one saved fact, as stored (text). [] = fine.
export function checkFact(key: string, text: string): Problems {
  const k = factKey(key);
  if (!k || !FACT_CHECKS[k.kind]) return [`${key}: is not a known kind of save`];
  let value: unknown;
  try { value = JSON.parse(text); } catch { return [`${key}: is not valid JSON`]; }
  return FACT_CHECKS[k.kind](k.id, value);
}
