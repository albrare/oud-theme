/** قائمة المقارنة (2 إلى 4 منتجات)، محفوظة في متصفح العميل فقط. */
export const COMPARE_KEY = 't_compare';
export const COMPARE_MAX = 4;
export const COMPARE_EVENT = 'br:compare:changed';

function storage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function getCompare(store: Storage | undefined = storage()): number[] {
  try {
    const list = JSON.parse(store?.getItem(COMPARE_KEY) || '[]');
    return Array.isArray(list) ? list.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, COMPARE_MAX) : [];
  } catch {
    return [];
  }
}

function save(ids: number[], store: Storage | undefined) {
  try {
    store?.setItem(COMPARE_KEY, JSON.stringify(ids));
  } catch {
    /* blocked */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(COMPARE_EVENT));
}

/** يضيف أو يشيل المنتج. يرجع `full` إذا القائمة فيها 4 والمنتج مو منها. */
export function toggleCompare(id: number, store: Storage | undefined = storage()): 'added' | 'removed' | 'full' {
  const ids = getCompare(store);
  const n = Number(id);
  if (ids.includes(n)) {
    save(ids.filter((x) => x !== n), store);
    return 'removed';
  }
  if (ids.length >= COMPARE_MAX) return 'full';
  save([...ids, n], store);
  return 'added';
}

export function removeCompare(id: number, store: Storage | undefined = storage()) {
  save(getCompare(store).filter((x) => x !== Number(id)), store);
}

export function clearCompare(store: Storage | undefined = storage()) {
  save([], store);
}

export type CompareRow = { key: string; label: string; values: string[] };

/** الصفوف اللي تختلف بين المنتجات (أو كلها إذا `onlyDiff` false). */
export function visibleRows(rows: CompareRow[], onlyDiff: boolean): CompareRow[] {
  return onlyDiff ? rows.filter((r) => new Set(r.values).size > 1) : rows;
}
