import { describe, expect, test } from 'vitest';
import { realLocalSave as realSave } from './fixtures/realLocalSave';
import { checkDayResult, checkGameState, checkResults, checkSaved, checkSavedText, isDateKey, isGameKey, isStepKey, savedKind } from './validate';

const win = { dateKey: '2026-11-30', mode: 'easy', status: 'won', guesses: 3, rounds: 1, hints: 0, playedOn: '2026-11-30', spyglasses: 0, spyglassPoints: 0 };

describe('real saves', () => {
  // A save made by playing the real game (seeded streak, a repair, rare sightings, Spyglass, Lookout, Practice,
  // a note flag, settings, a boat look, the compass). Every key in it must pass.
  test('every key the game saved passes its check', () => {
    const problems = Object.entries(realSave).flatMap(([key, text]) => checkSavedText(key, text));
    expect(problems).toEqual([]);
  });
  test('the sample covers the main kinds of save', () => {
    const kinds = new Set(Object.keys(realSave).map(savedKind));
    for (const k of ['results', 'badges', 'boatLooks', 'boatLooksBy', 'looks', 'game', 'extras', 'repairs', 'spyglass', 'prefs']) expect(kinds.has(k)).toBe(true);
  });
});

describe('ids', () => {
  test('a DateKey is a real calendar day', () => {
    expect(isDateKey('2026-11-30')).toBe(true);
    expect(isDateKey('2028-02-29')).toBe(true);
    expect(isDateKey('2026-02-29')).toBe(false);
    expect(isDateKey('2026-11-31')).toBe(false);
    expect(isDateKey('2026-1-3')).toBe(false);
    expect(isDateKey(20261130)).toBe(false);
  });
  test('a GameKey is a day and easy or hard', () => {
    expect(isGameKey('2026-11-30:hard')).toBe(true);
    expect(isGameKey('2026-11-30:practice-easy')).toBe(false);
    expect(isGameKey('2026-11-30')).toBe(false);
    expect(isGameKey('2026-11-30:easy:x')).toBe(false);
  });
  test('a StepKey is a boat and one of its four looks', () => {
    expect(isStepKey('canoe:sea')).toBe(true);
    expect(isStepKey('canoe:night')).toBe(false);
    expect(isStepKey('dinghy:sea')).toBe(false);
  });
  test('storage keys name their kind', () => {
    expect(savedKind('fog:results')).toBe('results');
    expect(savedKind('fog-test:results')).toBe('results');
    expect(savedKind('fog:game:2026-11-30:easy')).toBe('game');
    expect(savedKind('fog:practice-hard')).toBe('retired');
    expect(savedKind('fog:practice')).toBe('game');
    expect(savedKind('fog:practice-setup')).toBe('practice-setup');
    expect(savedKind('fog:game:yesterday:easy')).toBe(null);
    expect(savedKind('other:results')).toBe(null);
  });
});

describe('results', () => {
  test('a good result passes', () => expect(checkDayResult(win, '2026-11-30:easy')).toEqual([]));
  test('older results without Spyglass fields pass', () => {
    const { spyglasses, spyglassPoints, ...old } = win;
    expect(spyglasses + spyglassPoints).toBe(0);
    expect(checkDayResult(old, '2026-11-30:easy')).toEqual([]);
  });
  test('a result saved under the wrong game is caught', () => {
    expect(checkDayResult(win, '2026-11-30:hard')).toEqual(['2026-11-30:hard: is saved under the wrong game']);
  });
  test('impossible days and counts are caught', () => {
    expect(checkDayResult({ ...win, dateKey: '2026-11-31' }).length).toBeGreaterThan(0);
    expect(checkDayResult({ ...win, guesses: 0 }).length).toBe(1);
    expect(checkDayResult({ ...win, hints: -1 }).length).toBe(1);
    expect(checkDayResult({ ...win, status: 'playing' }).length).toBe(1);
  });
  test('a game played before its own day is caught (a wrong clock)', () => {
    expect(checkDayResult({ ...win, playedOn: '2026-11-29' }, '2026-11-30:easy')).toEqual(['2026-11-30:easy: was played before its own day']);
  });
  test('the results map checks its keys too', () => {
    expect(checkResults({ '2026-11-30:easy': win })).toEqual([]);
    expect(checkResults({ 'yesterday:easy': win })).toEqual(['results: "yesterday:easy" is not a game (day:easy or day:hard)']);
    expect(checkResults([])).toEqual(['results: is not an object']);
  });
});

describe('games in progress', () => {
  const game = { dateKey: '2026-11-30', mode: 'hard', guesses: [[0, 1, 2, 3, 4]], feedback: [{ exact: 1, near: 2 }], current: [null, null, null, null, null], status: 'playing' };
  test('a good game passes, and so does an older one with fewer fields', () => expect(checkGameState(game)).toEqual([]));
  test('a Practice game has a practice key instead of a day', () => {
    expect(checkGameState({ ...game, dateKey: 'practice-1763391234567', mode: 'practice' })).toEqual([]);
  });
  test('the row each hint came on is checked', () => {
    expect(checkGameState({ ...game, hintLog: [{ kind: 'out', ship: 2, row: 1 }, { kind: 'pinned', spot: 0, ship: 3, row: 0 }] })).toEqual([]);
    expect(checkGameState({ ...game, hintLog: [{ kind: 'pinned', ship: 3, row: 0 }] }).length).toBe(1);
  });
  test('marks that don\'t match the rows are caught', () => {
    expect(checkGameState({ ...game, feedback: [] })).toEqual(['game: feedback and guesses have different lengths']);
  });
  test('a ship that doesn\'t exist is caught', () => {
    expect(checkGameState({ ...game, guesses: [[0, 1, 2, 3, 6]] }).length).toBe(1);
  });
  test('note flags must be row:spot and a known flag', () => {
    expect(checkGameState({ ...game, notes: { '0:1': 'exact' } })).toEqual([]);
    expect(checkGameState({ ...game, mentored: true })).toEqual([]);
    expect(checkGameState({ ...game, mentored: false })).toEqual(['game: mentored is not true']);
    expect(checkGameState({ ...game, notes: { '0:1': 'maybe' } })).toEqual(['game.notes.0:1: is not a note flag']);
  });
});

describe('the rest of the saves', () => {
  test('older shapes still pass (they are carried over on load)', () => {
    expect(checkSaved('fog:albatross', '2026-11-20')).toEqual([]);
    expect(checkSaved('fog:years', { paper: 2 })).toEqual([]);
    expect(checkSaved('fog:yearsOn', { paper: '2026-11-20' })).toEqual([]);
    expect(checkSaved('fog:boatLooksBy', { 'paper:color': '' })).toEqual([]);
  });
  test('sightings: days where days are saved, games where games are saved', () => {
    expect(checkSaved('fog:crab', ['2026-11-26'])).toEqual([]);
    expect(checkSaved('fog:crab', ['2026-11-26:easy'])).toEqual(['crab[0]: is not a day']);
    expect(checkSaved('fog:hermit', ['2026-11-26:easy'])).toEqual([]);
    expect(checkSaved('fog:extras', { walrus: ['2026-11-26:easy'] })).toEqual([]);
    expect(checkSaved('fog:extras', { narwhal: ['2026-11-26:easy'] })).toEqual(['extras: "narwhal" is not a rare sighting']);
  });
  test('stores', () => {
    expect(checkSaved('fog:repairs', { usedOnes: 1, usedThrees: 0, days: ['2026-11-28'] })).toEqual([]);
    expect(checkSaved('fog:repairs', { usedOnes: 1, days: [] })).toEqual(['repairs: is not { usedOnes, usedThrees, days }']);
    expect(checkSaved('fog:spyglass', { added: 0, used: [{ day: '2026-11-30', mode: 'hard' }] })).toEqual([]);
  });
  test('settings: any field may be missing, but the ones there must fit', () => {
    expect(checkSaved('fog:prefs', {})).toEqual([]);
    expect(checkSaved('fog:prefs', { look: 'dark', carry: false })).toEqual([]);
    expect(checkSaved('fog:prefs', { look: 'poster' })).toEqual([]);
    expect(checkSaved('fog:prefs', { mentor: { on: true, fleetsLeft: true, known: false, sure: true, out: true } })).toEqual([]);
    expect(checkSaved('fog:prefs', { mentor: { on: 'yes' } })).toEqual(['prefs: mentor is not on, fleetsLeft, known, sure and out, each true or false']);
    expect(checkSaved('fog:prefs', { look: 'night' })).toEqual(['prefs: look is not light, dark, storm, auto or poster']);
  });
  test('an unknown key, or text that isn\'t JSON, is reported', () => {
    expect(checkSaved('fog:mystery', 1)).toEqual(['fog:mystery: is not a known kind of save']);
    expect(checkSavedText('fog:results', '{"2026-11-30:easy":')).toEqual(['fog:results: is not valid JSON']);
  });
});
