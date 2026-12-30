// Moving old saves to v2 (data/migrate.ts), and the stores it runs on (data/store.ts).
import { beforeEach, describe, expect, test } from 'vitest';

// ---- a pretend localStorage: the old code reads it, and localStore() is tested on it
const storage = {} as Record<string, string> & Storage;
for (const [name, fn] of Object.entries({
  getItem: (k: string) => (k in storage ? storage[k] : null),
  setItem: (k: string, v: string) => { storage[k] = String(v); },
  removeItem: (k: string) => { delete storage[k]; },
  clear: () => { for (const k of Object.keys(storage)) delete storage[k]; },
  key: (i: number) => Object.keys(storage)[i] ?? null,
})) Object.defineProperty(storage, name, { value: fn, enumerable: false });
Object.defineProperty(storage, 'length', { get: () => Object.keys(storage).length, enumerable: false });
(globalThis as unknown as { localStorage: Storage }).localStorage = storage;

import { moveToV2 } from './migrate';
import { readRecord } from './record';
import { localStore, memoryStore } from './store';
import { makeApi } from './api';
import { apiV1 } from './legacy/localApiV1';
import { realLocalSave } from '../model/fixtures/realLocalSave';

const TODAY = '2026-12-06';
// The real save, as the store sees it (keys without 'fog:').
const realOld = () => Object.fromEntries(Object.entries(realLocalSave).map(([k, v]) => [k.slice(4), v]));
const canon = (v: unknown): string => JSON.stringify(v, (_k, x) =>
  x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x);

beforeEach(() => storage.clear());

describe('stores', () => {
  for (const [name, make] of [['memory', () => memoryStore()], ['localStorage', () => localStore('fog')]] as const) {
    test(`${name}: setOnce writes once, set replaces, keys by prefix, remove`, () => {
      const s = make();
      expect(s.setOnce('v2:a', '1')).toBe(true);
      expect(s.setOnce('v2:a', '2')).toBe(false);
      expect(s.get('v2:a')).toBe('1');
      s.set('v2:b', '1'); s.set('v2:b', '2');
      expect(s.get('v2:b')).toBe('2');
      s.set('other', 'x');
      expect(s.keys('v2:').sort()).toEqual(['v2:a', 'v2:b']);
      s.remove('v2:a');
      expect(s.get('v2:a')).toBe(null);
    });
  }
  test('localStorage: keys carry the store prefix, and other stores are left alone', () => {
    localStore('fog').set('v2:x', '1');
    localStore('fog-test').set('v2:x', '2');
    expect(storage['fog:v2:x']).toBe('1');
    expect(localStore('fog').keys('v2:')).toEqual(['v2:x']);
  });
});

describe('moving a real save', () => {
  test('nothing in it is reported as broken', () => {
    expect(moveToV2(memoryStore(realOld()), TODAY).problems).toEqual([]);
  });

  test('the screens show the same before and after', async () => {
    for (const [k, v] of Object.entries(realLocalSave)) storage.setItem(k, v);
    const view = async (api: typeof apiV1) => ({
      progress: await api.loadProgress(TODAY), stats: await api.loadStats(), day: await api.loadDay('2026-12-05'),
      next: await api.nextUnplayed('easy', TODAY), compass: api.hasCompass?.('gold'),
    });
    const before = JSON.parse(JSON.stringify(await view(apiV1)));
    const after = JSON.parse(JSON.stringify(await view(makeApi(memoryStore(realOld())))));
    // Decided differences only (docs/DATA-MODEL.md, Part 7): '' for "no game" in looksEarnedBy, and first-sighting
    // dates that are now the day it happened. Same-day play (this save) gives the same dates.
    for (const p of [before.progress, after.progress]) p.looksEarnedBy = Object.fromEntries(Object.entries(p.looksEarnedBy).filter(([, by]) => by !== ''));
    for (const p of [before.progress, after.progress]) { delete p.ladder; delete p.visitors; delete p.repairsDone; delete p.bestStreak; delete p.trophy; delete p.cups; if (p.extras) { delete p.extras.urchin; delete p.extras.coralurchin; delete p.extras.buttercupurchin; delete p.extras.orca; } } // the boat ladder: v1 had none; the boats themselves must match
    // The sightings ladders: v1 bucketed every score from 8 up together; each game now has its own top spot.
    for (const v of [before, after]) delete v.stats.sightings;
    expect(canon(after)).toBe(canon(before));
  });

  test('the old keys are kept, unchanged', () => {
    const store = memoryStore(realOld());
    moveToV2(store, TODAY);
    for (const [k, v] of Object.entries(realOld())) expect(store.get(k)).toBe(v);
  });

  test('moving twice gives the same save as moving once', () => {
    const once = memoryStore(realOld()); moveToV2(once, TODAY);
    const twice = memoryStore(realOld()); moveToV2(twice, TODAY);
    twice.remove('v2:moved'); // pretend the marker never got written, so the move runs again in full
    moveToV2(twice, TODAY);
    expect(canon(twice.dump())).toBe(canon(once.dump()));
  });

  test('a move that stops after any number of writes finishes cleanly next time', () => {
    const full = memoryStore(realOld()); moveToV2(full, TODAY);
    const writes = Object.keys(full.dump()).length - Object.keys(realOld()).length;
    expect(writes).toBeGreaterThan(20);
    for (let stopAt = 0; stopAt < writes; stopAt++) {
      const broken = memoryStore(realOld(), stopAt);
      let threw = false;
      try { moveToV2(broken, TODAY); } catch { threw = true; }
      expect(threw).toBe(true);
      expect(broken.get('v2:moved')).toBe(null); // not marked as moved
      const again = memoryStore(broken.dump());
      moveToV2(again, TODAY);
      expect(canon(again.dump())).toBe(canon(full.dump()));
    }
  });
});

describe('moving older and broken saves', () => {
  test('pre-track saves: a boat keeps its colors, second-year colors become its Open Sea look', () => {
    const store = memoryStore({ badges: JSON.stringify({ paper: '2026-01-01', rowboat: '2026-01-03' }), years: JSON.stringify({ paper: 2 }) });
    moveToV2(store, TODAY);
    const { looks } = readRecord(store).record;
    expect(looks['paper:color'].on).toBe('2026-01-01');
    expect(looks['paper:sea'].on).toBe('2026-01-01');
    expect(looks['rowboat:color'].on).toBe('2026-01-03');
    expect(looks['rowboat:sea']).toBe(undefined);
  });

  test('the very old single albatross day becomes one sighting', () => {
    const store = memoryStore({ albatross: JSON.stringify('2026-11-20') });
    moveToV2(store, TODAY);
    expect(readRecord(store).record.sightings.albatross).toEqual([{ game: null, on: '2026-11-20' }]);
  });

  test('a broken value is skipped and reported; everything else still moves', () => {
    const old = realOld();
    old.badges = '{"paper": 12}';      // not a day
    old.crab = 'not json';
    const results = JSON.parse(old.results);
    const someGame = Object.keys(results)[0];
    results[someGame].guesses = -1;   // one broken game
    old.results = JSON.stringify(results);
    const store = memoryStore(old);
    const { problems } = moveToV2(store, TODAY);
    expect(problems.length).toBe(3);
    const { record } = readRecord(store);
    expect(record.results[someGame]).toBe(undefined);
    expect(Object.keys(record.results).length).toBe(Object.keys(results).length - 1);
    expect(record.sightings.crab.length).toBe(0);
    expect(record.finds.gold).toBe('2026-12-06');
  });

  test('an empty save moves to an empty record', () => {
    const store = memoryStore();
    expect(moveToV2(store, TODAY)).toEqual({ moved: true, problems: [] });
    expect(Object.keys(store.dump())).toEqual(['v2:moved']);
  });
});

describe('reading never trusts a saved value blindly', () => {
  test('a bad fact is skipped and reported; the game keeps going', async () => {
    const store = memoryStore({ 'v2:moved': '{"version":2}', 'v2:result:2026-12-01:easy': '{"oops":1}', 'v2:boat:paper': '{"on":"2026-12-01"}' });
    const api = makeApi(store);
    const p = await api.loadProgress(TODAY);
    expect(p.badges.paper).toBe('2026-12-01');
    expect(api.problems().length).toBeGreaterThan(0);
    expect(api.problems().every((x) => x.includes('2026-12-01:easy'))).toBe(true); // all about that one game
  });
  test('loading never writes', async () => {
    const store = memoryStore(realOld());
    const api = makeApi(store);
    await api.loadProgress(TODAY); // the first load moves the save (the one time a load writes)
    const after = canon(store.dump());
    await api.loadProgress(TODAY); await api.loadStats(); await api.loadDay(TODAY); await api.nextUnplayed('hard', TODAY);
    await api.loadProgress('2027-03-01');
    expect(canon(store.dump())).toBe(after);
  });
});
