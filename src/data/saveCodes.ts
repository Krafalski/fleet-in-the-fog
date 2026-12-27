// Save codes on this device: make one from the saved facts, check a pasted one, and load it in place of what's
// here (the format itself is data/saveCode.ts). The web version offers these through the GameApi; a version that
// saves on a server leaves them out, and Settings then shows no save section.
import { BADGES } from '../rules/badges';
import { checkGameState } from '../model/validate';
import { loadPrefs, savePrefs } from './prefs';
import {
  markMoved, readRecord, saveAdmiral, saveBoat, saveCup, saveFind, saveGolden, saveLook, saveRepair,
  saveResult, saveSighting, setAdded, setSails, sightingSlot,
} from './record';
import { SaveCodeError, packSave, recentGames, unpackSave } from './saveCode';
import type { SaveBundle } from './saveCode';
import type { SaveStore } from './store';
import type { GameState } from '../model/game';
import type { SightingKind } from '../model/player';
import type { SaveCheck, SaveCodes, SaveSummary } from '../model/gameApi';

const GAME_KEYS = 'game:';
const FACT_KEYS = 'v2:';
// The code that was here before the last load, kept so a mistaken load can be undone by pasting it back.
export const BEFORE_LOAD_KEY = 'save-code-before-load';

export function makeSaveCodes(store: SaveStore): SaveCodes {
  function bundle(today: string): SaveBundle {
    const games: Record<string, GameState> = {};
    for (const key of store.keys(GAME_KEYS)) {
      try {
        const g: unknown = JSON.parse(store.get(key) ?? 'null');
        if (checkGameState(g).length === 0) games[key.slice(GAME_KEYS.length)] = g as GameState;
      } catch { /* an unreadable game is left out, as the game itself would skip it */ }
    }
    const { look, descriptions, carry, notesTip, winsSeen } = loadPrefs();
    return { record: readRecord(store).record, prefs: { look, descriptions, carry, notesTip, winsSeen }, games: recentGames(games, today) };
  }

  return {
    make: (today) => packSave(bundle(today)).code,

    check(text): SaveCheck {
      let pasted: SaveBundle;
      try {
        pasted = unpackSave(text);
      } catch (e) {
        return { problem: e instanceof SaveCodeError ? e.message : "This save code couldn't be read." };
      }
      return {
        summary: summarize(pasted),
        load: (today) => {
          store.set(BEFORE_LOAD_KEY, packSave(bundle(today)).code);
          replaceWith(store, pasted);
        },
      };
    },
  };
}

// What a pasted code holds, for the player to spot-check before loading it.
export function summarize({ record }: SaveBundle): SaveSummary {
  const results = Object.values(record.results);
  const days = results.map((r) => r.dateKey).sort();
  const newest = Object.entries(record.boats).sort(([, a], [, b]) => a.localeCompare(b)).at(-1)?.[0];
  const sightings = Object.values(record.sightings).flat();
  const inMode = (mode: string) => sightings.filter((s) => s.game?.endsWith(`:${mode}`)).length;
  return {
    games: results.length,
    won: results.filter((r) => r.status === 'won').length,
    firstDay: days[0] ?? null,
    lastDay: days.at(-1) ?? null,
    currentBoat: BADGES.find((b) => b.kind === newest)?.name ?? null,
    baySightings: inMode('easy'),
    seaSightings: inMode('hard'),
  };
}

// Clears this device's facts and daily games, then writes the pasted ones through the same save functions the game
// uses. The old-layout keys stay as they are (they're only read once, by the move to the new layout), and the
// "moved" marker stays, so that move never runs again over the loaded save.
function replaceWith(store: SaveStore, { record, prefs, games }: SaveBundle) {
  for (const key of [...store.keys(FACT_KEYS), ...store.keys(GAME_KEYS)]) store.remove(key);
  markMoved(store);

  for (const r of Object.values(record.results)) saveResult(store, r);
  for (const [kind, on] of Object.entries(record.boats)) saveBoat(store, kind, on);
  for (const [step, { on, by }] of Object.entries(record.looks)) saveLook(store, step, on, by);
  if (record.admiral) saveAdmiral(store, record.admiral);
  for (const [key, { on, by }] of Object.entries(record.cups)) saveCup(store, key, on, by);
  for (const [kind, list] of Object.entries(record.sightings) as [SightingKind, typeof record.sightings[SightingKind]][]) {
    list.forEach((s, i) => saveSighting(store, kind, s.game ? sightingSlot(kind, s.game) : `restored-${i}`, s));
  }
  for (const use of record.repairs) saveRepair(store, use);
  const perGame = new Map<string, number>();
  record.golden.forEach((use, i) => {
    if (!use.game) { saveGolden(store, `restored-${i}`, use); return; }
    const n = perGame.get(use.game) ?? 0;
    perGame.set(use.game, n + 1);
    saveGolden(store, `${use.game}:${n}`, use);
  });
  for (const metal of ['gold', 'silver'] as const) { const on = record.finds[metal]; if (on) saveFind(store, metal, on); }
  for (const [kind, look] of Object.entries(record.sailsIn)) setSails(store, kind, look);
  setAdded(store, record.added);
  for (const [key, g] of Object.entries(games)) store.set(`${GAME_KEYS}${key}`, JSON.stringify(g));
  if (prefs) savePrefs({ ...loadPrefs(), ...prefs });
}
