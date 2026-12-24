import { describe, it, expect, beforeEach } from 'vitest';
import { getCompare, toggleCompare, removeCompare, clearCompare, visibleRows, COMPARE_MAX } from '../../app/lib/compareList';

describe('compare list', () => {
  beforeEach(() => clearCompare());

  it('adds, removes and stops at four products', () => {
    expect(toggleCompare(1)).toBe('added');
    expect(toggleCompare(2)).toBe('added');
    expect(getCompare()).toEqual([1, 2]);
    expect(toggleCompare(1)).toBe('removed');
    toggleCompare(3);
    toggleCompare(4);
    toggleCompare(5);
    expect(getCompare()).toHaveLength(COMPARE_MAX);
    expect(toggleCompare(6)).toBe('full');
    removeCompare(3);
    expect(getCompare()).toEqual([2, 4, 5]);
  });
});

describe('visibleRows', () => {
  const rows = [
    { key: 'a', label: 'A', values: ['x', 'x'] },
    { key: 'b', label: 'B', values: ['x', 'y'] },
  ];
  it('hides rows that match on every product only when asked', () => {
    expect(visibleRows(rows, false)).toHaveLength(2);
    expect(visibleRows(rows, true).map((r) => r.key)).toEqual(['b']);
  });
});
