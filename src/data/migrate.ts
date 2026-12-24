// Moving a save from the old layout (v1: one big key per kind, rewritten every time) to v2 (one fact per key,
// written once). Runs the first time the new code opens a save.
//
// What it promises (each one is tested in migrate.test.ts):
// - The old keys are never changed or deleted. They stay as a backup, and the old code can still open them.
// - Running it twice gives the same save as running it once (every fact is written with setOnce).
// - A move that stops halfway (page closed, storage full) finishes cleanly next time: `moved` is written last.
// - The screens show the same as before, apart from the changes listed in docs/DATA-MODEL.md (Part 7).
// - A broken old value is skipped and reported, never copied, and never stops the rest of the move.
import { BADGES } from '../rules/badges';
import { awardsDue, streakOf } from '../rules/progress';
import { hasMoved, markMoved, readRecord, saveAdmiral, saveBoat, saveCup, saveFind, saveGolden, saveLook, saveRepair, saveResult, saveSighting, setAdded, setSails, sightingSlot } from './record';
import { checkDayResult, checkSaved } from '../model/validate';
import type { SaveStore } from './store';
import type { BoatLook } from '../model/fleet';
import type { DayResult, RepairStock, RepairsUsed, SightingKind, SpyglassSaved } from '../model/player';

export type MoveReport = { moved: boolean; problems: string[] };

export function moveToV2(store: SaveStore, today: string): MoveReport {
  if (hasMoved(store)) return { moved: false, problems: [] };
  const problems: string[] = [];

  // One old key, parsed and checked. Missing → undefined. Broken → undefined, and reported.
  function old<T>(name: string): T | undefined {
    const text = store.get(name);
    if (text === null) return undefined;
    let value: unknown;
    try { value = JSON.parse(text); } catch { problems.push(`${name}: is not valid JSON`); return undefined; }
    if (name === 'results') return value as T; // checked game by game below, so one bad game doesn't lose the rest
    const wrong = checkSaved(`fog:${name}`, value);
    if (wrong.length) { problems.push(...wrong); return undefined; }
    return value as T;
  }

  // Results: the record everything else is worked out from.
  const results: Record<string, DayResult> = {};
  const savedResults = old<Record<string, unknown>>('results');
  if (savedResults && typeof savedResults === 'object' && !Array.isArray(savedResults)) {
    for (const [key, r] of Object.entries(savedResults)) {
      const wrong = checkDayResult(r, key);
      if (wrong.length) { problems.push(...wrong); continue; }
      results[key] = r as DayResult;
      saveResult(store, r as DayResult);
    }
  } else if (savedResults !== undefined) problems.push('results: is not an object');

  // Boats, and the looks each boat has been earned in. Saves from before the two tracks kept a year count per boat:
  // an earned boat keeps its own colors, and its second-year colors become its Open Sea look.
  const badges = old<Record<string, string>>('badges') ?? {};
  for (const [kind, on] of Object.entries(badges)) saveBoat(store, kind, on);
  let looks = old<Record<string, string>>('boatLooks');
  if (!looks) {
    const years = old<Record<string, number>>('years') ?? {};
    const yearsOn = old<Record<string, string>>('yearsOn') ?? {};
    looks = {};
    for (const b of BADGES) {
      if (b.days === null || !badges[b.kind]) continue;
      looks[`${b.kind}:color`] = badges[b.kind];
      if ((years[b.kind] ?? 1) >= 2) looks[`${b.kind}:sea`] = yearsOn[b.kind] ?? badges[b.kind];
    }
  }
  const lookBy = old<Record<string, string>>('boatLooksBy') ?? {};
  for (const [key, on] of Object.entries(looks)) saveLook(store, key, on, lookBy[key] ?? '');
  const trophy = old<string | null>('trophy');
  if (trophy) saveAdmiral(store, trophy);

  // Rare sightings, all into one shape: { game, on }.
  // The albatross list only kept days (the day played), so each becomes its own 'old-<n>' sighting, with no game.
  const albatrosses = old<string[]>('albatrosses') ?? (() => { const first = old<string | null>('albatross'); return first ? [first] : []; })();
  albatrosses.forEach((on, i) => saveSighting(store, 'albatross', `old-${i}`, { game: null, on }));
  // The nautilus and the crab kept the puzzle day: the game is whichever of that day's two was played last.
  const lastOfDay = (day: string) => {
    const both = (['easy', 'hard'] as const).map((m) => results[`${day}:${m}`]).filter((r): r is DayResult => !!r);
    if (both.length < 2) return { game: null, on: day };
    const last = both[0].playedOn > both[1].playedOn ? both[0] : both[1];
    return { game: `${last.dateKey}:${last.mode}`, on: last.playedOn };
  };
  for (const kind of ['nautilus', 'crab'] as const) {
    for (const day of old<string[]>(kind) ?? []) saveSighting(store, kind, sightingSlot(kind, day), lastOfDay(day));
  }
  // The rest kept the game: the day it happened is the day that game was played.
  const ofGame = (game: string) => ({ game, on: results[game]?.playedOn ?? game.split(':')[0] });
  for (const game of old<string[]>('hermit') ?? []) saveSighting(store, 'hermit', game, ofGame(game));
  const extras = old<Partial<Record<SightingKind, string[]>>>('extras') ?? {};
  for (const [kind, list] of Object.entries(extras)) for (const game of list ?? []) saveSighting(store, kind as SightingKind, game, ofGame(game));

  // Ship's stores. Old repairs were one running total: they become one repair with every mended day.
  const repairs = old<RepairsUsed>('repairs');
  if (repairs && repairs.days.length) saveRepair(store, { on: null, days: [...repairs.days].sort(), cost: { ones: repairs.usedOnes, threes: repairs.usedThrees } });
  const spyglass = old<SpyglassSaved>('spyglass');
  (spyglass?.used ?? []).forEach((u, i) => saveGolden(store, `old-${i}`, { on: u.day, game: null }));
  const added = old<RepairStock>('repairs-added');
  if ((added || spyglass?.added) && store.get('v2:added') === null) {
    setAdded(store, { ones: added?.ones ?? 0, threes: added?.threes ?? 0, spyglasses: spyglass?.added ?? 0 });
  }
  const gold = old<string | null>('compass');
  if (gold) saveFind(store, 'gold', gold);
  const silver = old<string | null>('compassSilver');
  if (silver) saveFind(store, 'silver', silver);
  for (const [kind, look] of Object.entries(old<Record<string, BoatLook>>('looks') ?? {})) {
    if (store.get(`v2:sails:${kind}`) === null) setSails(store, kind, look);
  }

  // The old code handed out looks already reached whenever the fleet loaded. Do that one last time, here, so they
  // keep today's date instead of moving forward a day at a time until the next game is recorded.
  const record = readRecord(store).record;
  const due = awardsDue(record, streakOf(record, today), today);
  for (const key of due.looks) saveLook(store, key, today, '');
  for (const kind of due.boats) saveBoat(store, kind, today);
  for (const key of due.cups) saveCup(store, key, due.record.cups[key].on, '');

  markMoved(store);
  return { moved: true, problems };
}
