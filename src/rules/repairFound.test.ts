// "Still to find" drops the streak repairs once the player has had one, even after it's been used (Karo, Dec 7).
import { describe, expect, test } from 'vitest';
import { emptyRecord, progressOf } from './progress';

const TODAY = '2026-12-06';

describe('repairFound', () => {
  test('a new player has not found one', () => {
    expect(progressOf(emptyRecord(), TODAY).repairFound).toBe(false);
  });
  test('one given (or earned) counts as found', () => {
    const record = emptyRecord(); record.added.ones = 1;
    expect(progressOf(record, TODAY).repairFound).toBe(true);
  });
  test('still found after it has been used', () => {
    const record = emptyRecord(); record.added.ones = 1;
    record.repairs.push({ usedOn: '2026-12-05', days: ['2026-12-04'], cost: { ones: 1, threes: 0 } } as never);
    const p = progressOf(record, TODAY);
    expect(p.repairs.ones).toBe(0);
    expect(p.repairFound).toBe(true);
  });
});
