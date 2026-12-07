// Where saved text lives. The game's save code (record.ts, migrate.ts, api.ts) only talks to a SaveStore, so the
// same code runs on any of these:
//   localStore('fog')   the browser (localStorage), keys prefixed 'fog:'
//   memoryStore()       a plain in-memory map, for tests; it behaves like Redis, write-once included
//   (later) a Reddit store: the player's saves held in memory, sent to the server through an outbox (docs/LATER.md)
// Keys passed in are short ('v2:result:2026-11-30:easy'); the store adds its own prefix.

export interface SaveStore {
  get(key: string): string | null;
  // Write, replacing what's there. For things that change (a game in progress, a setting).
  set(key: string, text: string): void;
  // Write only if nothing is saved there yet; true if this call wrote it. For facts, which never change once saved:
  // a result, a sighting, a boat earned. Two devices racing can't overwrite each other's facts.
  setOnce(key: string, text: string): boolean;
  remove(key: string): void;
  // Every key that starts with `prefix` (without the store's own prefix).
  keys(prefix: string): string[];
}

// The browser's localStorage. Storage can be full, blocked or missing (private windows, some webviews): reads then
// come back empty and writes are skipped, so the game keeps working, it just isn't remembered.
export function localStore(prefix: string): SaveStore {
  const full = (key: string) => `${prefix}:${key}`;
  const store: SaveStore = {
    get(key) {
      try { return localStorage.getItem(full(key)); } catch { return null; }
    },
    set(key, text) {
      try { localStorage.setItem(full(key), text); } catch { /* full or unavailable */ }
    },
    setOnce(key, text) {
      if (store.get(key) !== null) return false;
      store.set(key, text);
      return store.get(key) === text;
    },
    remove(key) {
      try { localStorage.removeItem(full(key)); } catch { /* unavailable */ }
    },
    keys(start) {
      try {
        const head = full(start);
        const out: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k !== null && k.startsWith(head)) out.push(k.slice(prefix.length + 1));
        }
        return out;
      } catch { return []; }
    },
  };
  return store;
}

// An in-memory store. `failAfter` makes every write after that many throw, to test what happens when saving stops
// halfway (a page closed in the middle of a move, say).
export function memoryStore(start: Record<string, string> = {}, failAfter = Infinity): SaveStore & { dump(): Record<string, string> } {
  const data = new Map(Object.entries(start));
  let writes = 0;
  const count = () => { if (++writes > failAfter) throw new Error('memoryStore: stopped (failAfter)'); };
  return {
    get: (key) => data.get(key) ?? null,
    set: (key, text) => { count(); data.set(key, text); },
    setOnce: (key, text) => { if (data.has(key)) return false; count(); data.set(key, text); return true; },
    remove: (key) => { count(); data.delete(key); },
    keys: (prefix) => [...data.keys()].filter((k) => k.startsWith(prefix)),
    dump: () => Object.fromEntries([...data.entries()].sort(([a], [b]) => a.localeCompare(b))),
  };
}
