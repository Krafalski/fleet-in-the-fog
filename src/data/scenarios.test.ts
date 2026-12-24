// The old save code (data/legacy, v1) and the new one (v2) must agree. Two ways:
// 1. Live: the same scripted weeks of play, through each; every answer the game gets back must match.
// 2. Moved: weeks played on the old code, then opened by the new code; every screen must show the same.
// The only differences allowed are the ones decided on purpose (docs/DATA-MODEL.md, Part 7), each named below.
import { beforeEach, describe, expect, test } from 'vitest';

// ---- a pretend localStorage, for the old code (it only knows the browser's storage)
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

import { apiV1 } from './legacy/localApiV1';
import { makeApi } from './api';
import { memoryStore } from './store';
import { SCRIPTS, runScript, type Step } from './scenarios.testkit';

beforeEach(() => storage.clear());

// JSON with sorted keys, so two answers compare by content, not by key order.
const canon = (v: unknown): string => JSON.stringify(v, (_k, x) =>
  x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x);

// The decided differences (docs/DATA-MODEL.md, Part 7, and the boat ladder of Dec 19), taken out before comparing:
// - looksEarnedBy: v1 left out looks with no game, v2 lists them with ''. Both read as "no game".
// - first-sighting dates on past days: v1 showed the puzzle day for the nautilus, crab, hermit crab and the
//   lobster/walrus/starfish family; v2 shows the day it happened. Same-day play gives the same date.
// - the lobsters' first date: a lobster comes with an albatross, on a guess, and a guess only knows the clock.
//   The scripts play past dates while the clock says today, so v1 (the puzzle day) and v2 (the clock's day) differ
//   here; in real play they're the same day. Their counts are still compared; their date is tested in api.test.ts.
// - the barnacle (Dec 24): v1 came for losing the Keep trying too, v2 for the first lost game. Tested in api.test.ts.
function decided(out: unknown, pastDays: boolean): unknown {
  if (out && typeof out === 'object' && 'barnacle' in out) { const { barnacle: _, ...rest } = out as Record<string, unknown>; out = rest; }
  if (!out || typeof out !== 'object' || !('looksEarnedBy' in out)) return out;
  const p = JSON.parse(JSON.stringify(out));
  // The boat ladder (Dec 19, docs/REWARDS-PLAN.md): the Open Sea's streak boats now come a day after the Bay's, so
  // only the Bay looks are compared here (the Open Sea ladder is tested in rules/badges.test.ts); v2 also reports
  // where the player stands on the ladder.
  delete p.ladder;
  delete p.visitors; // the weekday visitors (Dec 22): v1 had none
  delete p.trophy; delete p.cups; // the Fleet Admiral cup retired for the year's cups (Dec 24): v1 had the one, v2 the others
  if (p.extras) { delete p.extras.urchin; delete p.extras.coralurchin; delete p.extras.barnacle; } // practice's urchins (Dec 24): v1 had none; the barnacle: above
  delete p.repairsDone; delete p.bestStreak; // v2 only (Dec 19): repairs retire after the streak months; the best streak
  for (const field of ['looksEarned', 'looksEarnedBy']) {
    p[field] = Object.fromEntries(Object.entries(p[field] as Record<string, string>).filter(([key]) => !/:(sea|jewel)$/.test(key)));
  }
  p.looksEarnedBy = Object.fromEntries(Object.entries(p.looksEarnedBy as Record<string, string>).filter(([, by]) => by !== ''));
  for (const k of ['lobster', 'bluelobster']) delete (p.extras as Record<string, { first?: string | null }>)[k].first;
  if (pastDays) {
    for (const k of ['nautilus', 'crab', 'hermit']) delete p[k];
    for (const e of Object.values(p.extras as Record<string, { first?: string | null }>)) delete e.first;
  }
  return p;
}
const firstDifference = (a: Step[], b: Step[], pastDays: boolean) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] && { ...a[i], out: decided(a[i].out, pastDays) }, y = b[i] && { ...b[i], out: decided(b[i].out, pastDays) };
    if (canon(x) !== canon(y)) return { step: i, v1: x, v2: y };
  }
  return null;
};
const PAST = (name: string) => name.startsWith('past days');

describe('live: the same play through the old and the new code', () => {
  for (const script of SCRIPTS) {
    test(script.name, async () => {
      const v1 = await runScript(script, apiV1);
      storage.clear();
      const v2 = await runScript(script, makeApi(memoryStore()));
      expect(v2.length).toBe(v1.length);
      const diff = firstDifference(v1, v2, PAST(script.name));
      expect(diff).toBe(null);
    });
  }
});

describe('moved: played on the old code, opened by the new', () => {
  for (const script of SCRIPTS) {
    test(script.name, async () => {
      const steps = await runScript(script, apiV1);
      const lastDay = [...steps].reverse().find((s) => s.what === 'progress')!.at;
      // What the old code shows at the end
      const view = async (api: typeof apiV1) => ({
        progress: decided(await api.loadProgress(lastDay), PAST(script.name)), stats: await api.loadStats(),
        nextEasy: await api.nextUnplayed('easy', lastDay), nextHard: await api.nextUnplayed('hard', lastDay),
        results: await api.loadResults(Object.keys(JSON.parse(storage.getItem('fog:results') ?? '{}')).map((k) => k.split(':')[0]), 'easy'),
      });
      const before = await view(apiV1);
      // ...copied into a fresh store, as the new code will find it in the browser
      const old: Record<string, string> = {};
      for (const k of Object.keys(storage)) if (k.startsWith('fog:')) old[k.slice(4)] = storage[k];
      const store = memoryStore(old);
      const after = await view(makeApi(store));
      expect(canon(after)).toBe(canon(before));
      // The old keys are all still there, unchanged
      for (const [k, text] of Object.entries(old)) expect(store.get(k)).toBe(text);
    });
  }
});
