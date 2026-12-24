// A player's saved facts, one key each (docs/DATA-MODEL.md, Part 6):
//   v2:result:<GameKey>            DayResult            the game that counts, written once
//   v2:boat:<kind>                 { on }               a boat earned
//   v2:look:<StepKey>              { on, by }           a boat look earned, and the game that earned it
//   v2:admiral                     { on }               the Fleet Admiral cup (retired Dec 24: the cups below)
//   v2:cup:<track>:<year>          { on, by }           a year's cup ('bay:1' at 365 Bay wins), and the game that won it
//   v2:sighting:<kind>:<slot>      { game, on }         a rare sighting (slot: see sightingSlot)
//   v2:repair:<first mended day>   { on, days, cost }   a streak repair used
//   v2:golden:<GameKey>:<n>        { on, game }         a golden Spyglass spent (the game's nth Spyglass)
//   v2:find:gold | silver          { on }               a compass found
//   v2:sails:<kind>                BoatLook             the look a boat sails in (a choice: can change)
//   v2:added                       { ones, threes, spyglasses }   added by hand for testing (can change)
//   v2:moved                       { version: 2 }       this save has been moved from the old layout
// Facts are written with setOnce, so a fact can't be overwritten, by a second device or a double tap.
// Reading checks every value (model/validate.ts) and skips any that don't fit, so one bad key can't break the game.
import { emptyRecord } from '../rules/progress';
import { checkFact, factKey } from '../model/validate';
import type { SaveStore } from './store';
import type { BoatLook } from '../model/fleet';
import type { Added, DayResult, GoldenUse, PlayerRecord, RepairUse, Sighting, SightingKind } from '../model/player';

const V2 = 'v2:';
const put = (store: SaveStore, key: string, value: unknown) => store.setOnce(`${V2}${key}`, JSON.stringify(value));

// The slot that keeps one moment from counting twice. Crabs and nautiluses belong to a puzzle day (both games make
// one); every other sighting to one game.
export function sightingSlot(kind: SightingKind, game: string): string {
  return kind === 'crab' || kind === 'nautilus' ? game.split(':')[0] : game;
}

// ---------- reading ----------

export type ReadResult = { record: PlayerRecord; problems: string[] };

export function readRecord(store: SaveStore): ReadResult {
  const record = emptyRecord();
  const problems: string[] = [];
  for (const key of store.keys(V2).sort()) {
    const text = store.get(key);
    if (text === null) continue;
    const wrong = checkFact(key, text);
    if (wrong.length) { problems.push(...wrong); continue; }
    const { kind, id } = factKey(key)!;
    const v = JSON.parse(text);
    switch (kind) {
      case 'result': record.results[id] = v as DayResult; break;
      case 'boat': record.boats[id] = v.on; break;
      case 'look': record.looks[id] = { on: v.on, by: v.by }; break;
      case 'admiral': record.admiral = v.on; break;
      case 'cup': record.cups[id] = { on: v.on, by: v.by }; break;
      case 'sighting': record.sightings[id.split(':')[0] as SightingKind].push({ game: v.game, on: v.on }); break;
      case 'repair': record.repairs.push(v as RepairUse); break;
      case 'golden': record.golden.push({ on: v.on, game: v.game }); break;
      case 'find': record.finds[id as 'gold' | 'silver'] = v.on; break;
      case 'sails': record.sailsIn[id] = v as BoatLook; break;
      case 'added': record.added = v as Added; break;
      // 'moved' is a marker, not part of the record
    }
  }
  // Sightings oldest first, so a list reads in the order things happened.
  for (const list of Object.values(record.sightings)) list.sort((a, b) => a.on.localeCompare(b.on));
  return { record, problems };
}

export const hasMoved = (store: SaveStore) => store.get(`${V2}moved`) !== null;
export const markMoved = (store: SaveStore) => put(store, 'moved', { version: 2 });

// ---------- writing facts (each true if this call saved it, false if it was already there) ----------

export const saveResult = (store: SaveStore, r: DayResult) => put(store, `result:${r.dateKey}:${r.mode}`, r);
export const saveBoat = (store: SaveStore, kind: string, on: string) => put(store, `boat:${kind}`, { on });
export const saveLook = (store: SaveStore, stepKey: string, on: string, by: string) => put(store, `look:${stepKey}`, { on, by });
export const saveAdmiral = (store: SaveStore, on: string) => put(store, 'admiral', { on });
export const saveCup = (store: SaveStore, key: string, on: string, by: string) => put(store, `cup:${key}`, { on, by });
export const saveSighting = (store: SaveStore, kind: SightingKind, slot: string, s: Sighting) => put(store, `sighting:${kind}:${slot}`, s);
export const saveRepair = (store: SaveStore, use: RepairUse) => put(store, `repair:${use.days[0]}`, use);
export const saveGolden = (store: SaveStore, id: string, use: GoldenUse) => put(store, `golden:${id}`, use);
export const saveFind = (store: SaveStore, metal: 'gold' | 'silver', on: string) => put(store, `find:${metal}`, { on });

// ---------- writing choices (these can change) ----------

export const setSails = (store: SaveStore, kind: string, look: BoatLook) => store.set(`${V2}sails:${kind}`, JSON.stringify(look));
export const setAdded = (store: SaveStore, added: Added) => store.set(`${V2}added`, JSON.stringify(added));

// ---------- dev tools only (the Dev bar and address add-ons): these break the write-once rule on purpose ----------

export const devPutResult = (store: SaveStore, r: DayResult) => store.set(`${V2}result:${r.dateKey}:${r.mode}`, JSON.stringify(r));
export const devPutSighting = (store: SaveStore, kind: SightingKind, slot: string, s: Sighting) => store.set(`${V2}sighting:${kind}:${slot}`, JSON.stringify(s));
// Forget facts by their key after 'v2:' ('result:2026-11-30:easy').
export const devForget = (store: SaveStore, keys: string[]) => { for (const k of keys) store.remove(`${V2}${k}`); };
export const allFactKeys = (store: SaveStore) => store.keys(V2).map((k) => k.slice(V2.length));
