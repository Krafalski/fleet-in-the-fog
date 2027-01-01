// The one place the game talks to "the outside": loading, saving, scoring, results, boats.
// Screens only ever call `api` (the GameApi in model/gameApi.ts) and the few helpers exported below.
//
// How saving works (docs/DATA-MODEL.md, Parts 6 and 7):
// - Every fact is its own key, written once (data/record.ts). Loading never writes.
// - What facts mean (streak, boats due, stock left, the fleet screen's numbers) is worked out by rules/progress.ts.
// - The code runs on a SaveStore (data/store.ts): the browser's localStorage here; on Reddit, a store that sends
//   saves to the server. The game logic is the same for both.
// - An old save is moved to the new layout the first time it's opened (data/migrate.ts). The old keys are kept.
import { addDays } from '../rules/dates';
import { BADGES, ghostFor, trackFor } from '../rules/badges';
import { noMatchShips } from '../rules/reducer';
import { LAUNCH_DATE, MODES, SPYGLASS_COST, atNoon, gameScore, isNoon, isPractice, otherGameOf, isWin, nextHint, playedOnFor, puzzleForDate, score, scoreSpots, spyglassSpot } from '../rules/game';
import { PRACTICE_LADDERS, practiceHarbor, practiceSightingFor } from '../rules/sightings';
import { boardRows, newGame, setupOf, slotsOf, totalGuesses } from '../rules/reducer';
import { PRACTICE_START, practiceKept, type PracticeSetup } from '../rules/practice';
import { ARCHIVE_WINS_NEEDED, awardsDue, goldenLeft, progressOf, repairState, resultScore, statsOf, streakOf } from '../rules/progress';
import { alwaysPlane, testGame } from '../dev/flags';
import { localStore, type SaveStore } from './store';
import { STORE } from './storeName';
import { makeSaveCodes } from './saveCodes';
import { moveToV2 } from './migrate';
import { checkGameState, checkSaved } from '../model/validate';
import { todayKey } from './today';
import {
  allFactKeys, devForget, devPutResult, devPutSighting, hasMoved, readRecord, saveBoat, saveCup, saveFind, saveGolden, saveLook,
  saveRepair, saveResult, saveSighting, setAdded, setSails, sightingSlot,
} from './record';
import type { DailyMode, Mode, Status } from '../model/ids';
import type { Feedback, GameState } from '../model/game';
import type { DayResult, PlaneBoard, PlaneChoice, PlayerRecord, RepairStock, Sighting, SightingKind } from '../model/player';
import type { GameApi } from '../model/gameApi';
import { keepPracticeFind } from './practiceChest';

export { ARCHIVE_WINS_NEEDED, EXTRA_KINDS, resultScore } from '../rules/progress';

export { STORE };
// Test games start with a few repairs, so the repair flow can be tried without playing for weeks.
const TEST_REPAIRS: RepairStock = testGame ? { ones: 2, threes: 2 } : { ones: 0, threes: 0 };
// A game's hidden fleet: the day's, or a practice game's, in its own size.
const puzzleOf = (state: GameState) => puzzleForDate(state.dateKey, state.mode, slotsOf(state));

// A made-up key that seeds a new random practice puzzle.
export const newPracticeKey = () => `practice-${Date.now()}`;

const gameOf = (state: { dateKey: string; mode: Mode }) => `${state.dateKey}:${state.mode}`;
// Practice has one save (docs/PRACTICE-ONE-SAVE-PLAN.md): the game, and the setup a new game uses.
const PRACTICE_KEY = 'practice';
const PRACTICE_SETUP_KEY = 'practice-setup';
const OLD_PRACTICE_KEYS = ['practice-easy', 'practice-hard']; // the old saves, one per size, now dropped
const gameSaveKey = (dateKey: string, mode: Mode) => (isPractice(mode) ? PRACTICE_KEY : `game:${dateKey}:${mode}`);

export type Api = GameApi & {
  // Saved values that didn't pass their check (skipped, so the game keeps going), for the Dev bar.
  problems(): string[];
};

export function makeApi(store: SaveStore, bonusRepairs: RepairStock = { ones: 0, threes: 0 }): Api {
  let problems: string[] = [];
  for (const old of OLD_PRACTICE_KEYS) store.remove(old); // dropped, not moved (only family plays the web)

  // The setup a new practice game uses: the last one played, or the Open Sea the very first time.
  function practiceSetup(): PracticeSetup {
    try {
      const saved: unknown = JSON.parse(store.get(PRACTICE_SETUP_KEY) ?? 'null');
      if (saved !== null && checkSaved(`fog:${PRACTICE_SETUP_KEY}`, saved).length === 0) return saved as PracticeSetup;
    } catch { /* unreadable: start fresh */ }
    return PRACTICE_START;
  }

  // The player's saved facts, as one record. Moves an old save first, the first time.
  function record(): PlayerRecord {
    if (!hasMoved(store)) problems = moveToV2(store, todayKey()).problems;
    const read = readRecord(store);
    if (read.problems.length) problems = [...new Set([...problems, ...read.problems])];
    return read.record;
  }
  const count = (kind: SightingKind) => record().sightings[kind].length;
  // Saves a sighting (once per slot) and returns how many of that kind there are now.
  function sight(kind: SightingKind, game: string, on: string): number {
    saveSighting(store, kind, sightingSlot(kind, game), { game, on });
    return count(kind);
  }
  // Saves every boat look, boat and cup the record has reached; returns the new boats, biggest last.
  function award(rec: PlayerRecord, today: string, extra: string[] = [], by = ''): string[] {
    const due = awardsDue(rec, streakOf(rec, today), today, extra, by);
    // Each dated the day it was reached (usually today; earlier when catching up over seeded test days).
    for (const key of due.looks) saveLook(store, key, due.record.looks[key].on, due.record.looks[key].by);
    const newBoats = due.boats.filter((kind) => saveBoat(store, kind, due.record.boats[kind]));
    for (const key of due.cups) saveCup(store, key, due.record.cups[key].on, due.record.cups[key].by);
    return newBoats;
  }

  // The spyglass works in Hard, and in Practice with totals only (Easy already shows every spot).
  const spyglassAllowed = (state: GameState) => state.status === 'playing' && !state.perSpot && (state.mode === 'hard' || state.mode === 'hard-noon' || isPractice(state.mode));
  // Golden ones are only spent on a daily game's first try: Practice and Replays always cost points.
  const spendsGolden = (state: GameState) => !isPractice(state.mode) && state.rounds === 1;

  const api: Api = {
    problems: () => problems,

    async loadGame(dateKey, mode) {
      return api.peekGame!(dateKey, mode);
    },

    peekGame(dateKey, mode) {
      const key = gameSaveKey(dateKey, mode);
      // Read before the save's own check below: reading the record can reset the problems list.
      const played = isPractice(mode) ? undefined : record().results[gameOf({ dateKey, mode })];
      const text = store.get(key);
      let saved: Partial<GameState> | null = null;
      try { saved = text ? JSON.parse(text) : null; } catch { saved = null; }
      // A save that doesn't pass its check (half-written, from an incompatible version, edited by hand) is skipped:
      // the player gets a fresh board and the Dev bar lists what was wrong. It's left in storage, and the next save
      // replaces it.
      if (saved !== null) {
        const found = checkGameState(saved);
        if (saved.mode !== undefined && saved.mode !== mode && !isPractice(mode)) found.push('game: mode is not the one asked for');
        if (found.length) {
          problems = [...new Set([...problems, ...found.map((p) => `${key} ${p}`)])];
          saved = null;
        }
      }
      // Start from a fresh game, so a save from an older version still has every field.
      // Practice: the game in progress, or a finished one until the midnight after it ended; otherwise a new game
      // with the last setup (the Open Sea the very first time).
      if (isPractice(mode)) {
        const kept = saved && (saved.status === 'playing' || (saved.endedOn !== undefined && practiceKept(saved.endedOn, todayKey())));
        if (!saved || !kept) return newGame(newPracticeKey(), mode, [], practiceSetup());
        const fresh = newGame(saved.dateKey ?? newPracticeKey(), mode, [], { perSpot: saved.perSpot ?? PRACTICE_START.perSpot, slots: saved.slots ?? MODES[mode].slots });
        return { ...fresh, ...saved, mode };
      }
      const fresh = newGame(dateKey, mode, puzzleForDate(dateKey, mode).ruledOut);
      if (saved) return { ...fresh, ...saved };
      // Finished already, but its board isn't on this device (played on another one, or loaded from a save code,
      // which keeps rows for the last week only): a fresh board as a Replay, so it plays just for fun and the first
      // game still counts.
      return played ? { ...fresh, rounds: (played.rounds ?? 1) + 1, earlierGuesses: played.guesses } : fresh;
    },

    async saveGame(state) {
      // A practice game remembers the day it ended (it's kept until the midnight after), and its setup is the one the
      // next new game uses.
      const saved = isPractice(state.mode) && state.status !== 'playing' && !state.endedOn ? { ...state, endedOn: todayKey() } : state;
      store.set(gameSaveKey(state.dateKey, state.mode), JSON.stringify(saved));
      if (isPractice(state.mode)) store.set(PRACTICE_SETUP_KEY, JSON.stringify(setupOf(state)));
    },

    async submitGuess(state, guess) {
      const { code } = puzzleOf(state);
      const feedback: Feedback = { ...score(guess, code), spots: scoreSpots(guess, code) };
      const guessesMade = state.guesses.length + 1;
      const status: Status = isWin(feedback, slotsOf(state))
        ? 'won'
        : guessesMade >= boardRows({ ...state, status: 'playing' }) ? 'lost' : 'playing';
      // Every ship right, every spot wrong: an albatross. Daily games (past days too) count one per game, dated the
      // day it happened. Practice shows it just for fun (0 = not counted).
      let albatross: number | undefined;
      if (feedback.exact === 0 && feedback.near === guess.length) {
        albatross = isPractice(state.mode) ? 0 : sight('albatross', gameOf(state), todayKey());
      }
      // ...and on the very first guess of the game: a lobster.
      let lobster: number | undefined;
      if (albatross && state.guesses.length === 0 && !(state.tries ?? []).length) {
        lobster = sight(trackFor(state.mode as DailyMode) === 'sea' ? 'bluelobster' : 'lobster', gameOf(state), todayKey());
      }
      return { feedback, status, answer: status === 'playing' ? null : code, albatross, lobster };
    },

    async askHint(state) {
      const { code } = puzzleOf(state);
      // Ships a row with no anchors already proves are out are skipped: the Lookout names the next one in its
      // usual order, so it's the same for everyone with the same board, and never spent on what the board shows.
      return nextHint(code, [...state.ruledOut, ...noMatchShips(state)], MODES[state.mode].ships);
    },

    async checkSpyglass(state) {
      const rec = record();
      const left = goldenLeft(rec);
      const streak = streakOf(rec, todayKey());
      const next = BADGES.find((b) => b.days !== null && b.days > streak);
      const nextBoat = next && next.days !== null ? { name: next.name, days: next.days - streak } : null;
      if (!spyglassAllowed(state)) return { allowed: false, available: false, golden: false, goldenLeft: left, nextBoat };
      const { code } = puzzleOf(state);
      const found = spyglassSpot(code, state.guesses, state.locked ?? []);
      return { allowed: true, available: found !== null, golden: spendsGolden(state) && left > 0, goldenLeft: left, nextBoat };
    },

    async useSpyglass(state, today) {
      if (!spyglassAllowed(state)) return null;
      const { code } = puzzleOf(state);
      const found = spyglassSpot(code, state.guesses, state.locked ?? []);
      if (!found) return null;
      const golden = spendsGolden(state) && goldenLeft(record()) > 0;
      // One key per Spyglass in the game, so a double tap can't spend two.
      if (golden) saveGolden(store, `${gameOf(state)}:${state.spyglasses ?? 0}`, { on: today, game: gameOf(state) });
      return { ...found, cost: golden ? 0 : SPYGLASS_COST, golden };
    },

    async revealAnswer(state) {
      return puzzleOf(state).code;
    },

    async recordResult(state, today) {
      const key = gameOf(state);
      const daily = !isPractice(state.mode);
      const tries = state.tries ?? [];
      // A win after Keep trying: a hermit crab. The day's result stays the first try's (the loss).
      const hermit = state.status === 'won' && tries.length > 0 && daily ? sight('hermit', key, today) : undefined;
      // Lost the first Keep trying too (in the Bay or the Open Sea): a barnacle, for sticking with it no matter what.
      // Once ever. Rare on purpose: Keep trying has 10 more rows.
      const barnacle = state.status === 'lost' && tries.length === 1 && daily && count('barnacle') === 0
        ? (sight('barnacle', key, today), true) : undefined;
      // A practice win: its animal goes in the practice chest, the first time (data/practiceChest.ts). One far past
      // the board's rows is a sea urchin, which also counts as a sighting (rules/sightings.ts), saved with no game
      // (practice games aren't days); its slot is the practice game, so it counts once a game.
      // A practice win keeps its animal, unless Mentor helped (docs/MENTOR-PLAN.md).
      if (!daily && state.status === 'won' && !state.mentored) {
        const score = gameScore(state.guesses.length, state.hintsUsed, state.spyglassPoints ?? 0);
        const kind = practiceSightingFor(score, state);
        keepPracticeFind(practiceHarbor(state), kind, score, today);
        if (kind === PRACTICE_LADDERS[practiceHarbor(state)].beyond) saveSighting(store, kind as SightingKind, state.dateKey, { game: null, on: today });
      }
      const before = record();
      // Practice never counts, and the first finished try is the one that counts, forever.
      const result: DayResult | null = state.status === 'playing' || before.results[key] || !daily ? null : {
        dateKey: state.dateKey, mode: state.mode as DailyMode, status: state.status,
        guesses: totalGuesses(state), rounds: state.rounds, hints: state.hintsUsed, playedOn: playedOnFor(state.dateKey, state.mode, today),
        spyglasses: state.spyglasses ?? 0, spyglassPoints: state.spyglassPoints ?? 0,
      };
      if (!result || !saveResult(store, result)) {
        return { streak: streakOf(before, today), newBadges: [], hermit, barnacle }; // nothing new to record
      }
      const rec = record();
      const streak = streakOf(rec, today);
      const newBadges = award(rec, today, state.status === 'lost' ? [ghostFor(state.mode as DailyMode)] : [], key);
      // A daily loss (the first try, the one that counts): the buttercup urchin comes to keep you company, whatever happens
      // after (Keep trying, Reveal). Once a game.
      const buttercup = state.status === 'lost' ? sight('buttercupurchin', key, today) : undefined;
      const won = state.status === 'won';
      const other = rec.results[`${state.dateKey}:${otherGameOf(state.mode as DailyMode)}`]; // the same board in the other game
      // Both games of the same puzzle day won with the same score: a nautilus.
      const nautilus = won && other?.status === 'won' && resultScore(other) === resultScore(result) ? sight('nautilus', key, today) : undefined;
      // Both won, and the Bay took more guesses than the Open Sea: a crab (guesses only, so a hint can't buy one).
      // The pair's two games: morning with morning, noon with noon (the noon boards get a crab too).
      const noon = isNoon(state.mode);
      const bay = rec.results[`${state.dateKey}:${atNoon('easy', noon)}`], sea = rec.results[`${state.dateKey}:${atNoon('hard', noon)}`];
      const crab = won && bay?.status === 'won' && sea?.status === 'won' && bay.guesses > sea.guesses ? sight('crab', key, today) : undefined;
      // A win on the very last row of the first try: a walrus (phew).
      const walrus = won && !tries.length && state.guesses.length === MODES[state.mode].maxGuesses
        ? sight(trackFor(state.mode as DailyMode) === 'sea' ? 'pinkwalrus' : 'walrus', key, today) : undefined;
      // The fifth past-day win in this game: a starfish (Bay) or a sand dollar (Open Sea). Once ever.
      let starfish: boolean | undefined, sanddollar: boolean | undefined;
      if (won && today !== state.dateKey) {
        const kind = trackFor(state.mode as DailyMode) === 'sea' ? 'sanddollar' : 'starfish';
        const pastWins = Object.values(rec.results).filter((r) => trackFor(r.mode) === trackFor(state.mode as DailyMode) && r.status === 'won' && r.playedOn !== r.dateKey).length;
        if (pastWins >= ARCHIVE_WINS_NEEDED && count(kind) === 0) {
          sight(kind, key, today);
          if (kind === 'starfish') starfish = true; else sanddollar = true;
        }
      }
      return { streak, newBadges, nautilus, crab, hermit, walrus, starfish, sanddollar, buttercup };
    },

    async loadResults(dateKeys, mode) {
      const { results } = record();
      return Object.fromEntries(dateKeys.map((d) => [d, results[`${d}:${mode}`]]));
    },

    async loadDay(dateKey) {
      const { results } = record();
      return { easy: results[`${dateKey}:easy`], hard: results[`${dateKey}:hard`],
        'easy-noon': results[`${dateKey}:easy-noon`], 'hard-noon': results[`${dateKey}:hard-noon`] };
    },

    async nextUnplayed(mode, today) {
      const { results } = record();
      for (let day = LAUNCH_DATE; day < today; day = addDays(day, 1)) if (!results[`${day}:${mode}`]) return day;
      return null;
    },

    async loadStats() {
      return statsOf(record());
    },

    async loadProgress(today) {
      return progressOf(record(), today, bonusRepairs);
    },

    async useRepair(today) {
      const before = record();
      const { offer, gap } = repairState(before, today, bonusRepairs);
      if (!offer || !gap) return { streak: streakOf(before, today), newBadges: [] };
      saveRepair(store, { on: today, days: gap, cost: offer.cost });
      // The streak is back where it was, plus any days played since. That can be enough for a new boat.
      const rec = record();
      return { streak: streakOf(rec, today), newBadges: award(rec, today) };
    },

    hasCompass(metal) {
      return !!record().finds[metal];
    },

    async findCompass(today, metal = 'gold') {
      return saveFind(store, metal, today);
    },

    async saveBoatLook(kind, look) {
      setSails(store, kind, look);
    },

    // Testing (?seed=): hand out every boat the seeded days have reached, dated the day each was reached, without
    // waiting for today's win.
    devAwardDue(today) {
      award(record(), today);
    },

    async loadHarborFacts(mode, today) {
      const rec = record();
      return {
        sightings: rec.sightings,
        repairedToday: rec.repairs.some((r) => r.on === today),
        logWins: Object.values(rec.results).filter((r) => trackFor(r.mode) === trackFor(mode) && r.status === 'won' && r.playedOn !== r.dateKey).length,
      };
    },

    async sightOrca(state, today) {
      if (!isPractice(state.mode)) sight('orca', gameOf(state), today);
    },

    async loadDayStats() {
      return null; // everyone's numbers need the server
    },

    async postComment() {
      // Nothing to post to yet. On Devvit, the server submits this as a comment on the day's post.
    },

    saveCodes: makeSaveCodes(store),
  };
  return api;
}

// The store and the api the game uses. Point these at the Reddit store when the rebuild moves to Devvit.
const store = localStore(STORE);
export const api: Api = makeApi(store, TEST_REPAIRS);

// ---------- the "No match" plane (a per-device setting, not a fact) ----------
export const PLANE_FLIGHTS = 3;
const readJson = <T,>(key: string, fallback: T): T => { try { const t = store.get(key); return t ? JSON.parse(t) as T : fallback; } catch { return fallback; } };
const readPlane = () => { const v = readJson<unknown>('planeFlights', {}); return (v && typeof v === 'object' ? v : {}) as Partial<Record<PlaneBoard, number>>; };
const planeChoice = () => { const v = readJson<unknown>('planeChoice', null); return v === 'on' || v === 'off' ? v : null; };
// How many times the plane has flown, all boards together. (Still saved per board, so the old saves keep working.)
const flightsSoFar = () => Object.values(readPlane()).reduce<number>((sum, n) => sum + (typeof n === 'number' ? n : 0), 0);
// Whether the plane card shows On: the player's choice, or, with no choice, while flights are left.
// The card and the plane follow the same rule, so a card that says On always means the plane flies.
export function planeIsOn(): boolean {
  const choice = planeChoice();
  if (choice) return choice === 'on';
  return flightsSoFar() < PLANE_FLIGHTS;
}
export function setPlaneChoice(choice: PlaneChoice): void { store.set('planeChoice', JSON.stringify(choice)); }
export function planeMayFly(_board: PlaneBoard): boolean {
  if (alwaysPlane) return true;
  return planeIsOn();
}
export function notePlaneFlight(board: PlaneBoard): void {
  if (alwaysPlane) return;
  const all = readPlane();
  store.set('planeFlights', JSON.stringify({ ...all, [board]: (all[board] ?? 0) + 1 }));
}

// ---------- dev tools (the Dev bar and the address add-ons, only on localhost) ----------
// These break the write-once rule on purpose: testing needs to fake the past and take today back.

const moved = () => { if (!hasMoved(store)) moveToV2(store, todayKey()); };
const currentRecord = () => { moved(); return readRecord(store).record; };
const factValue = (key: string): { on?: string | null; game?: string | null } => { try { return JSON.parse(store.get(`v2:${key}`) ?? 'null') ?? {}; } catch { return {}; } };

// Testing (?add-repairs=2, ?add-long-repairs=1): extra repairs, on top of the earned ones.
export function addRepairs(ones: number, threes: number) {
  const a = currentRecord().added;
  setAdded(store, { ...a, ones: a.ones + ones, threes: a.threes + threes });
}
// Testing (?add-golden-spyglass=3): add golden Spyglasses.
export function addGoldenSpyglasses(n: number) {
  const a = currentRecord().added;
  setAdded(store, { ...a, spyglasses: a.spyglasses + n });
}
// Testing (?seed=, ?add-rare=): fake a past result or a sighting.
export const devSeedResult = (r: DayResult) => { moved(); devPutResult(store, r); };
export const devAddSighting = (kind: SightingKind, slot: string, s: Sighting) => { moved(); devPutSighting(store, kind, slot, s); };
export const devSightingSlots = (kind: SightingKind) => allFactKeys(store).filter((k) => k.startsWith(`sighting:${kind}:`)).map((k) => k.slice(`sighting:${kind}:`.length));

// Forget today's games in these modes, so today can be played from the very start (Reset today in the Dev bar).
// If no game is left today, whatever today brought is taken back too (boats, looks, the cup, sightings), so winning
// again earns them again. Golden Spyglasses spent today in these games come back.
export function resetToday(today: string, modes: DailyMode[] = ['easy', 'hard']) {
  moved();
  const inModes = (game: string | null | undefined) => !!game && game.startsWith(`${today}:`) && modes.includes(game.split(':')[1] as DailyMode);
  for (const mode of modes) store.remove(gameSaveKey(today, mode));
  devForget(store, modes.map((m) => `result:${today}:${m}`));
  const keys = allFactKeys(store);
  devForget(store, keys.filter((k) => k.startsWith('golden:') && factValue(k).on === today && (factValue(k).game === null || inModes(factValue(k).game))));
  if (keys.some((k) => k.startsWith(`result:${today}:`))) return; // the other game today stays, and what it earned
  devForget(store, keys.filter((k) => (k.startsWith('boat:') || k.startsWith('look:') || k.startsWith('cup:') || k === 'admiral') && factValue(k).on === today));
  devForget(store, keys.filter((k) => k.startsWith('sighting:') && (factValue(k).on === today || inModes(factValue(k).game) || k.split(':').slice(2).join(':') === today)));
}

// Forget everything this game has saved in this store (only the test games when the test game is on).
export function resetAll() {
  for (const key of store.keys('')) store.remove(key);
}
