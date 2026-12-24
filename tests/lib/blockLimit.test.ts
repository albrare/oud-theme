import { describe, it, expect } from 'vitest';
import { blockLimit, fullRowsOfFour } from '../../app/lib/blockLimit';

describe('blockLimit', () => {
  it('reads a number, or the same as a string', () => {
    expect(blockLimit(8)).toBe(8);
    expect(blockLimit(' 16 ')).toBe(16);
  });

  it('has none when it is missing or not a positive whole number', () => {
    for (const value of [undefined, null, '', 'x', 0, -4, 2.5, '0']) {
      expect(blockLimit(value)).toBeUndefined();
    }
  });
});

describe('fullRowsOfFour', () => {
  it('lays 8, 12 and 16 out four across so no row is short', () => {
    expect([8, 12, 16].map(fullRowsOfFour)).toEqual([true, true, true]);
  });

  it('keeps five across when that fills the rows, or nothing fills them', () => {
    expect([4, 5, 10, 20, 7, 9].map(fullRowsOfFour)).toEqual([false, false, false, false, false, false]);
  });
});
