import { describe, expect, test } from 'vitest';
import { mentorClues, mentorRows, mentorState, outlookOf } from './mentor';
import { averageLeft, worstCase } from './fleets';
import { allFleets, fleetsLeft, type Clue, type Fleet } from './fleets';
import { newGame, reducer } from '../reducer';
import { score } from '../game';
import type { GameState } from '../../model/game';

// A 5-spot practice game with these rows logged against a known fleet (0 fisher … 5 yacht).
const FLEET = [3, 1, 4, 4, 5] as Fleet;
function played(rows: Fleet[], extra: Partial<GameState> = {}): GameState {
  const base = { ...newGame('practice-test', 'practice'), slots: 5, perSpot: false, current: [null, null, null, null, null], ...extra } as GameState;
  return rows.reduce((g, guess) => reducer(g, { type: 'GUESS_SCORED', guess, feedback: score(guess, FLEET), status: 'playing', answer: null }), base);
}

describe('Mentor: what the board shows', () => {
  test("each row's count matches the fleets that fit its clues so far", () => {
    const rows = [[2, 2, 3, 3, 4], [3, 2, 4, 0, 5]] as Fleet[];
    const got = mentorRows(played(rows));
    const clues: Clue[] = rows.map((guess) => ({ kind: 'row', guess, feedback: score(guess, FLEET) }));
    expect(got.map((r) => r.left)).toEqual([1, 2].map((n) => fleetsLeft(clues.slice(0, n), allFleets(5)).length));
    expect(got[1].left).toBe(18);
  });
  test("marks come from what's known now, so an earlier row's marks update", () => {
    const first = mentorRows(played([[2, 2, 3, 3, 4]]));
    const later = mentorRows(played([[2, 2, 3, 3, 4], [3, 2, 4, 0, 5]]));
    expect(first[0].marks).toEqual([null, null, null, null, null]);
    // the reds in spots 3 and 4: red is surely in the fleet, but no fleet left has one there, so it goes elsewhere
    expect(later[0].marks).toEqual(['out', 'out', 'elsewhere', 'elsewhere', null]);
    expect(later[1].marks[0]).toBe('known');
  });
  test('once the fleet is found, earlier rows keep the marks from just before the win, and the winning row glows', () => {
    const rows = [[2, 2, 3, 3, 4], [3, 2, 4, 0, 5]] as Fleet[];
    const before = mentorRows(played(rows));
    const won = mentorRows(played([...rows, FLEET]));
    expect(won.slice(0, 2).map((r) => r.marks)).toEqual(before.map((r) => r.marks));
    expect(won[2].marks).toEqual(['known', 'known', 'known', 'known', 'known']);
    expect(won[2].left).toBe(1);
  });
  test('a Lookout counts as a clue', () => {
    const g = played([[2, 2, 3, 3, 4]], { ruledOut: [0], hintLog: [{ kind: 'out', ship: 0, row: 0 }] });
    expect(mentorRows(g)[0].left).toBeLessThan(mentorRows(played([[2, 2, 3, 3, 4]]))[0].left);
  });
  test("a full row's outlook: could it be the fleet, and what it would leave", () => {
    const { fleets } = mentorState(played([[2, 2, 3, 3, 4], [3, 2, 4, 0, 5]]));
    const mine = [3, 4, 4, 1, 5] as Fleet;
    expect(outlookOf(mine, fleets)).toEqual({ couldBe: true, average: averageLeft(mine, fleets), worst: worstCase(mine, fleets) });
    expect(outlookOf([2, 2, 2, 2, 2] as Fleet, fleets).couldBe).toBe(false);
  });
  test('the clues for the helpers: every logged row and every hint', () => {
    const g = played([[2, 2, 3, 3, 4]], { ruledOut: [0], hintLog: [{ kind: 'out', ship: 0, row: 1 }] });
    expect(mentorClues(g).map((c) => c.kind)).toEqual(['out', 'row']);
  });
});
