/**
 * نصوص السيو للتصنيفات والماركات والوسوم من `app/data/seo/`.
 *
 * ملف JSON لكل صفحة: `c-<رقم التصنيف>.json` و`b-<رقم الماركة>.json` و`t-<رقم الوسم>.json`،
 * وداخله `ar` و`en` بالحقول: title, description, heading, intro (HTML), faq [{q, a}].
 * كل ملف يصير قطعة صغيرة لحالها، فالصفحة تحمّل نصها هي بس.
 *
 * ليش هنا وليس في سلة: واجهة سلة ما ترجع عنوان ووصف SEO للتصنيفات ولا وصفها، فالسيرفر ما يقدر يقراها.
 */
import type { ListingSeo } from './seo';

export type SeoKind = 'c' | 'b' | 't';
export type SeoFile = { ar?: ListingSeo; en?: ListingSeo };

const FILES = import.meta.glob<SeoFile>('../data/seo/*.json', { import: 'default' });

export function pickLocale(file: SeoFile | null | undefined, locale?: string): ListingSeo | null {
  if (!file) return null;
  return (locale === 'en' ? file.en : file.ar) ?? null;
}

/** للّودر: يحمّل نص الصفحة وقت الحاجة. أي خطأ أو ملف ناقص يرجع null وما يوقف الصفحة. */
export async function loadListingSeo(
  kind: SeoKind,
  id: string | number | undefined,
  locale?: string,
  files: Record<string, () => Promise<SeoFile>> = FILES
): Promise<ListingSeo | null> {
  if (id == null || !/^\d+$/.test(String(id))) return null;
  const load = files[`../data/seo/${kind}-${id}.json`];
  if (!load) return null;
  try {
    return pickLocale(await load(), locale);
  } catch {
    return null;
  }
}
