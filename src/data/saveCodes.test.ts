// Save codes on this device (data/saveCodes.ts): make, check, load.
import { describe, expect, test } from 'vitest';

// ---- a pretend localStorage: the settings (data/prefs.ts) live there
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

import { BEFORE_LOAD_KEY, makeSaveCodes, summarize } from './saveCodes';
import { unpackSave } from './saveCode';
import { moveToV2 } from './migrate';
import { readRecord } from './record';
import { memoryStore } from './store';
import { makeApi } from './api';
import { finishedGame } from './scenarios.testkit';
import { realLocalSave } from '../model/fixtures/realLocalSave';

const TODAY = '2026-12-06';
function realStore() {
  const store = memoryStore(Object.fromEntries(Object.entries(realLocalSave).map(([k, v]) => [k.slice(4), v])));
  moveToV2(store, TODAY);
  store.set('game:2026-12-05:easy', JSON.stringify(finishedGame('2026-12-05', 'easy', 'won', { wrong: 2 })));
  return store;
}
// Facts by key. Sightings and golden Spyglasses with no game get new key names on load, so they're compared as lists.
const factsOf = (store: ReturnType<typeof memoryStore>) =>
  Object.fromEntries(Object.entries(store.dump()).filter(([k]) => k.startsWith('v2:') && !/^v2:(sighting|golden):/.test(k)));
const listsOf = (store: ReturnType<typeof memoryStore>) => {
  const { sightings, golden } = readRecord(store).record;
  return { sightings, golden };
};

describe('save codes on this device', () => {
  test('a code made here loads into an empty device: the same facts and the last week of games', () => {
    const code = makeSaveCodes(realStore()).make(TODAY);
    const fresh = memoryStore();
    const check = makeSaveCodes(fresh).check(code);
    if ('problem' in check) throw new Error(check.problem);
    check.load(TODAY);
    expect(readRecord(fresh).record.results).toEqual(readRecord(realStore()).record.results);
    expect(factsOf(fresh)).toEqual(factsOf(realStore()));
    expect(listsOf(fresh)).toEqual(listsOf(realStore()));
    expect(JSON.parse(fresh.get('game:2026-12-05:easy')!).guesses).toEqual(JSON.parse(realStore().get('game:2026-12-05:easy')!).guesses);
  });

  test("loading replaces what was here, and keeps the old code so it can be pasted back", () => {
    const here = memoryStore();
    here.set('v2:result:2026-11-01:easy', JSON.stringify({ dateKey: '2026-11-01', mode: 'easy', status: 'won', guesses: 3, rounds: 1, hints: 0, playedOn: '2026-11-01' }));
    const check = makeSaveCodes(here).check(makeSaveCodes(realStore()).make(TODAY));
    if ('problem' in check) throw new Error(check.problem);
    check.load(TODAY);
    expect(here.get('v2:result:2026-11-01:easy')).toBe(null);
    expect(Object.keys(unpackSave(here.get(BEFORE_LOAD_KEY)!).record.results)).toEqual(['2026-11-01:easy']);
  });

  test('the loaded save reads as a whole game: progress loads with no problems', async () => {
    const fresh = memoryStore();
    const check = makeSaveCodes(fresh).check(makeSaveCodes(realStore()).make(TODAY));
    if ('problem' in check) throw new Error(check.problem);
    check.load(TODAY);
    const api = makeApi(fresh);
    const progress = await api.loadProgress(TODAY);
    expect(api.problems()).toEqual([]);
    expect(progress.wins).toEqual(await makeApi(realStore()).loadProgress(TODAY).then((p) => p.wins));
  });

  test('the summary to spot-check', () => {
    const s = summarize(unpackSave(makeSaveCodes(realStore()).make(TODAY)));
    const results = Object.values(readRecord(realStore()).record.results);
    expect(s.games).toBe(results.length);
    expect(s.won).toBe(results.filter((r) => r.status === 'won').length);
    expect(s.firstDay! <= s.lastDay!).toBe(true);
    expect(typeof s.currentBoat).toBe('string');
  });

  test('a bad paste says what went wrong, and changes nothing', () => {
    const here = realStore();
    const before = here.dump();
    const check = makeSaveCodes(here).check('FOG1nope');
    expect('problem' in check && check.problem).toMatch(/incomplete or has a typo/);
    expect(here.dump()).toEqual(before);
  });
});
