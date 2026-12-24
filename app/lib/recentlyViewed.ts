/** آخر المنتجات اللي شافها العميل، محفوظة في متصفحه فقط (localStorage). */
export const RECENT_KEY = 't_recently_viewed';
export const RECENT_MAX = 12;

function read(storage: Storage | undefined): number[] {
  try {
    const raw = storage?.getItem(RECENT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
  } catch {
    return [];
  }
}

/**
 * يسجّل المنتج الحالي أول القائمة، ويرجع المنتجات اللي انشافت قبله (بدونه).
 * أي خطأ في التخزين (وضع خاص، متصفح يمنعه) يرجع قائمة فاضية بدون ما يوقف الصفحة.
 */
export function recordView(productId: number, storage?: Storage): number[] {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  const id = Number(productId);
  const before = read(store).filter((n) => n !== id);
  try {
    store?.setItem(RECENT_KEY, JSON.stringify([id, ...before].slice(0, RECENT_MAX)));
  } catch {
    /* storage full or blocked */
  }
  return before.slice(0, RECENT_MAX - 1);
}

/** المنتجات اللي شافها العميل، الأحدث أول، بدون تسجيل شي. */
export function readRecent(storage?: Storage): number[] {
  return read(storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined));
}
