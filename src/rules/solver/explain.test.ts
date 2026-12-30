import { describe, expect, test } from 'vitest';
import { newGame } from '../reducer';
import { score } from '../game';
import { SHIP_KINDS, SHIP_NAMES } from '../ships';
import type { GameState } from '../../model/game';
import type { Ship } from '../../model/ids';
import { couldHaveKnown, factLine, hintLines, luckLine, shapeOf, skillText, summaryLine, tipFor } from './explain';
import { fleetsAfter } from './fromGame';
import { knowledgeOf } from './knowledge';
import type { RowScore } from './stats';

const FLEET: Ship[] = [3, 1, 4, 1, 5];
const the = (ship: number) => `the ${SHIP_NAMES[SHIP_KINDS[ship]].toLowerCase()}`;
function played(rows: Ship[][], extra: Partial<GameState> = {}): GameState {
  const won = rows[rows.length - 1].every((s, i) => s === FLEET[i]);
  return { ...newGame('2026-12-27', 'hard'), guesses: rows, feedback: rows.map((r) => ({ ...score(r, FLEET), spots: [] })),
    status: won ? 'won' : 'lost', answer: FLEET, ...extra };
}
const luck = (luck: number, expected = 40, left = 10): RowScore => ({ skill: 50, luck, expected, left, chance: 0, bits: 1 });

describe('the words', () => {
  test("a guess's shape", () => {
    expect(shapeOf([0, 0, 1, 1, 2])).toBe('Two pairs and a single');
    expect(shapeOf([2, 0, 1, 2, 3])).toBe('A pair and three singles');
    expect(shapeOf([4, 4, 4, 4, 4])).toBe('Five of one ship');
  });
  test('the fact line: shape, kept and new, ruled out, fleets left against the worst case', () => {
    const g = played([[0, 0, 2, 2, 2], [3, 1, 4, 1, 5]]); // nothing right: both ships are gone
    expect(factLine(g, 0, fleetsAfter(g, 0).length)).toMatch(new RegExp(`^Three of one ship and a pair\\. It ruled out ${the(0)} and ${the(2)}\\. [\\d,]+ fleets left \\(it could have left up to [\\d,]+\\)\\.$`));
    expect(factLine(g, 1, 1)).toMatch(/^A pair and three singles\. You kept none from row 1 and tried four new ones\./);
    expect(factLine(g, 1, 1)).toMatch(/Only the fleet was left\.$/);
  });
  test('a hint says what it did, on the row it came before', () => {
    const g = played([[0, 0, 1, 2, 3], [3, 1, 4, 1, 5]], { hintLog: [{ kind: 'out', ship: 2, row: 1 }] });
    expect(hintLines(g, 0)).toEqual([]);
    expect(hintLines(g, 1)[0]).toMatch(new RegExp(`^Lookout: ${the(2)} ruled out, [\\d,]+ to [\\d,]+ fleets\\.$`));
  });
  test('tips: a row with nothing right, and the opener', () => {
    expect(tipFor(played([[0, 0, 2, 2, 2], FLEET]), 0, null)).toMatch(/^A row with nothing right/);
    expect(tipFor(played([[3, 3, 1, 1, 0], FLEET]), 0, null)).toMatch(/^The opener/);
  });
  test('"you could have known": a spot certain after row 1, filled in row 3', () => {
    const g = played([[3, 0, 0, 2, 2], [0, 1, 4, 1, 5], FLEET]);
    const open = knowledgeOf([], 5);
    const known = [{ ...open, spots: [3, null, null, null, null] }, { ...open, spots: [3, null, null, null, null] }, { ...open, spots: FLEET }];
    expect(couldHaveKnown(g, 0, known)).toEqual([`After row 1, ${the(3)} had to be in spot 1. You placed it there in row 3.`]);
    expect(couldHaveKnown(g, 1, known)).toEqual([]); // nothing new became certain
    expect(couldHaveKnown(g, 2, known)).toEqual([]); // the winning row: it placed every ship itself
  });
  test('the summary line, and luck only when it decided the game', () => {
    const g = played([[0, 0, 1, 2, 3], FLEET]);
    expect(summaryLine(g, 'Knuth', 3)).toBe('You beat Knuth today: 2 to 3.');
    expect(summaryLine(g, 'Knuth', 2)).toBe('You and Knuth both needed 2.');
    expect(luckLine([luck(50)], [luck(53)], 'Knuth')).toBe(null);
    expect(luckLine([luck(40)], [luck(50), luck(90, 19, 6)], 'Knuth')).toBe("Knuth's row 2 was lucky: that guess usually leaves about 19 fleets, and it left 6.");
    expect(luckLine([luck(20, 40, 58)], [luck(45)], 'Knuth')).toBe('Your row 1 was unlucky: that guess usually leaves about 40 fleets, and it left 58.');
    expect(luckLine([luck(80)], [luck(40)], 'Knuth')).toBe(null); // you were the lucky one: nothing to add
  });
});

describe('skill in words', () => {
  const base = { skill: 0, luck: 50, expected: 2, left: 2, chance: 0, bits: 0 };
  test('a row that told nothing new says so, and any other row shows its number', () => {
    expect(skillText(base)).toBe('No new info');
    expect(skillText({ ...base, skill: 40, bits: 1, left: 1 })).toBe('40');
    expect(skillText({ ...base, left: 1 })).toBe('0');
  });
});
