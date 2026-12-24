import { describe, it, expect } from 'vitest';
import { recordView, RECENT_KEY, RECENT_MAX } from '../../app/lib/recentlyViewed';

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size;
    },
  };
}

describe('recordView', () => {
  it('returns the products seen before, newest first, without the current one', () => {
    const s = memoryStorage();
    expect(recordView(1, s)).toEqual([]);
    recordView(2, s);
    expect(recordView(3, s)).toEqual([2, 1]);
    expect(recordView(1, s)).toEqual([3, 2]);
    expect(JSON.parse(s.getItem(RECENT_KEY)!)).toEqual([1, 3, 2]);
  });

  it('keeps at most the last few products', () => {
    const s = memoryStorage();
    for (let i = 1; i <= RECENT_MAX + 5; i++) recordView(i, s);
    expect(JSON.parse(s.getItem(RECENT_KEY)!)).toHaveLength(RECENT_MAX);
  });

  it('survives broken or blocked storage', () => {
    const s = memoryStorage();
    s.setItem(RECENT_KEY, 'not json');
    expect(recordView(5, s)).toEqual([]);
    const blocked = { ...memoryStorage(), setItem: () => { throw new Error('blocked'); } } as Storage;
    expect(recordView(5, blocked)).toEqual([]);
  });
});

import { readRecent } from '../../app/lib/recentlyViewed';
describe('readRecent', () => {
  it('reads the list without recording anything', () => {
    const m = new Map<string, string>([['t_recently_viewed', '[7,3]']]);
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: () => { throw new Error('no writes'); } } as unknown as Storage;
    expect(readRecent(s)).toEqual([7, 3]);
  });
});
