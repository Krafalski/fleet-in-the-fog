// Practice in one save (docs/PRACTICE-ONE-SAVE-PLAN.md): the game in progress waits; a finished one stays until the
// midnight after it ended; a new game uses the last setup (the Open Sea the very first time); the old saves are gone.
import { afterEach, describe, expect, test } from 'vitest';
import { makeApi } from './api';
import { memoryStore } from './store';
import { setTodayForTests } from './today';
import { newGame } from '../rules/reducer';
import type { GameState } from '../model/game';

const MON = '2027-01-04';
const TUE = '2027-01-05';
const WED = '2027-01-06';
const finished = (state: GameState): GameState => ({ ...state, status: 'won' });

afterEach(() => setTodayForTests(null));

describe('practice in one save', () => {
  test('the old saves (one per size) are removed when the save code starts', () => {
    const store = memoryStore();
    store.set('practice-easy', '{}');
    store.set('practice-hard', '{}');
    makeApi(store);
    expect(store.get('practice-easy')).toBeNull();
    expect(store.get('practice-hard')).toBeNull();
  });

  test('the very first practice starts as the Open Sea: totals, 5 spots', () => {
    const game = makeApi(memoryStore()).peekGame!('', 'practice');
    expect(game.perSpot).toBe(false);
    expect(game.slots).toBe(5);
    expect(game.status).toBe('playing');
  });

  test('one mode, one save: a saved game comes back as it was', async () => {
    const api = makeApi(memoryStore());
    await api.saveGame(newGame('practice-1', 'practice', [], { perSpot: true, slots: 8 }));
    const back = api.peekGame!('', 'practice');
    expect(back.dateKey).toBe('practice-1');
    expect(back.slots).toBe(8);
  });

  test('a game in progress waits, however long', async () => {
    setTodayForTests(MON);
    const api = makeApi(memoryStore());
    await api.saveGame(newGame('practice-1', 'practice', [], { perSpot: false, slots: 6 }));
    setTodayForTests('2027-03-01');
    expect(api.peekGame!('', 'practice').dateKey).toBe('practice-1');
  });

  test('a finished game remembers the day it ended, and stays until the midnight after', async () => {
    setTodayForTests(MON);
    const store = memoryStore();
    const api = makeApi(store);
    await api.saveGame(finished(newGame('practice-1', 'practice', [], { perSpot: true, slots: 7 })));
    expect(JSON.parse(store.get('practice')!).endedOn).toBe(MON);
    expect(api.peekGame!('', 'practice').dateKey).toBe('practice-1'); // that night
    setTodayForTests(TUE);
    expect(api.peekGame!('', 'practice').dateKey).toBe('practice-1'); // all the next day
    setTodayForTests(WED);
    const next = api.peekGame!('', 'practice');
    expect(next.dateKey).not.toBe('practice-1'); // then a new board
    expect(next.status).toBe('playing');
  });

  test('a new game uses the last setup played (anchors and 8 boats, say)', async () => {
    setTodayForTests(MON);
    const api = makeApi(memoryStore());
    await api.saveGame(finished(newGame('practice-1', 'practice', [], { perSpot: true, slots: 8 })));
    setTodayForTests(WED);
    const next = api.peekGame!('', 'practice');
    expect(next.perSpot).toBe(true);
    expect(next.slots).toBe(8);
  });

  test('a broken saved setup falls back to the Open Sea', () => {
    const store = memoryStore();
    store.set('practice-setup', JSON.stringify({ perSpot: false, slots: 8 })); // totals only go up to 6
    const game = makeApi(store).peekGame!('', 'practice');
    expect(game.perSpot).toBe(false);
    expect(game.slots).toBe(5);
  });
});
