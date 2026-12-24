/**
 * الأقسام الفرعية أعلى صفحة القسم، كروابط من السيرفر (تفيد العميل وقوقل).
 * تاخذها من بيانات القسم نفسه (`sub_categories`)، وما تظهر إذا القسم ما له أقسام فرعية.
 */
import { Link } from '@salla.sa/twilight-theme-engine/common';

type Sub = { id: number | string; name?: string; url?: string };

export function subCategoriesOf(entity: unknown): Sub[] {
  const e = entity as { sub_categories?: Sub[] | null; items?: Sub[] | null } | undefined;
  const list = (e?.sub_categories?.length ? e.sub_categories : e?.items) ?? [];
  return list.filter((c): c is Sub & { name: string; url: string } => !!c?.name?.trim() && !!c?.url);
}

export function SubCategories({ entity, label }: { entity: unknown; label: string }) {
  const subs = subCategoriesOf(entity);
  if (!subs.length) return null;
  return (
    <nav className="x-subcats" aria-label={label}>
      <ul className="x-subcats__list">
        {subs.map((c) => (
          <li key={String(c.id)}>
            <Link to={c.url!} className="x-subcats__item">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
