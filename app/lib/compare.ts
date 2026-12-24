/**
 * مساعدات جدول «قارن مع منتجات مشابهة».
 */

const toLatinDigits = (s: string) => s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));

/**
 * المقاس/الحجم من اسم المنتج. الوحدات الأطول أولًا («ملم» قبل «مل» قبل «م»)، والوحدة لازم
 * تكون كلمة كاملة: «800 مل» تطلع «800 مل» مو «800 م».
 */
const SIZE_RE =
  /(\d+(?:\.\d+)?)\s*(ملم|مم|مل|سم|لتر|ل|كيلو|كجم|كغ|جرام|غرام|جم|انش|إنش|متر|م|mm|ml|cm|kg|g|l|inch|m)(?![\p{L}])/iu;

export function sizeFromName(name = ''): string {
  const m = toLatinDigits(name).match(SIZE_RE);
  return m ? `${m[1]} ${m[2]}` : '—';
}

/** كلمات عامة ما تحدد نوع المنتج. */
const GENERIC = new Set(['جديد', 'عرض', 'طقم', 'مجموعة', 'من', 'مع', 'و', 'حجم', 'لون']);

const norm = (w: string) =>
  w
    .replace(/[إأآ]/g, 'ا')
    .replace(/ة$/, 'ه')
    .replace(/^(ال|وال|بال)/, '')
    .toLowerCase();

/** نوع المنتج: أول كلمة لها معنى في الاسم («كرسي رحلات…» ← «كرسي»). */
export function productKind(name = ''): string {
  const words = toLatinDigits(name)
    .split(/[\s\-–|/،,()]+/)
    .filter((w) => w && !/\d/.test(w) && !GENERIC.has(w));
  return words[0] ? norm(words[0]) : '';
}

/** يبقي المنتجات من نفس النوع فقط، عشان ما نقارن كرسي بدفاية. */
export function sameKind<T extends { name?: string }>(current: { name?: string }, items: T[]): T[] {
  const kind = productKind(current.name);
  if (!kind) return [];
  return items.filter((p) => productKind(p.name) === kind);
}
