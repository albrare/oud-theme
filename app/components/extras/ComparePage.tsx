/**
 * صفحة مقارنة المنتجات (/compare): 2 إلى 4 منتجات اختارها العميل،
 * من بيانات سلة الحقيقية: الصورة والسعر والماركة والتقييم والتوفر والمقاس.
 * «إخفاء المتطابق» يخفي الصفوف اللي قيمتها نفسها في كل المنتجات.
 * نقاط HookSlot لقوائم المنتجات (start / items.start / items.end / end) في كل الحالات،
 * عشان تطبيقات الشركاء تقدر تحقن فيها (ملاحظة مراجعة سلة على 1.3).
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useCompareList } from '../../hooks/useCompareList';
import { removeCompare, clearCompare, visibleRows, type CompareRow as Row } from '../../lib/compareList';
import { sizeFromName } from '../../lib/compare';
import { discountPercent } from '../../lib/cardExtras';


export function ComparePage() {
  const { locale, t } = useTranslation();
  const en = locale === 'en';
  const { format } = useMoney();
  const ids = useCompareList();
  const [items, setItems] = useState<Product[] | null>(null);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const key = ids.join(',');

  useEffect(() => {
    if (!ids.length) {
      setItems([]);
      return;
    }
    let alive = true;
    setItems(null);
    productApi
      .list({ source: 'selected', sourceValue: ids, perPage: ids.length })
      .then((res) => {
        if (!alive) return;
        const got = (res.items ?? []) as Product[];
        // نفس ترتيب اختيار العميل
        setItems(ids.map((id) => got.find((p) => Number(p.id) === id)).filter(Boolean) as Product[]);
      })
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const rows: Row[] = useMemo(() => {
    const list = items ?? [];
    const yes = t('blocks.theme.in_stock', 'In stock');
    const no = t('blocks.theme.out_of_stock', 'Out of stock');
    return [
      { key: 'brand', label: t('blocks.theme.brand', 'Brand'), values: list.map((p) => p.brand?.name || '—') },
      {
        key: 'discount',
        label: t('blocks.theme.discount', 'Discount'),
        values: list.map((p) => {
          const d = discountPercent(p);
          return d ? `${d}%` : '—';
        }),
      },
      {
        key: 'rating',
        label: t('blocks.theme.rating', 'Rating'),
        values: list.map((p) => (p.rating?.stars ? `${p.rating.stars} / 5${p.rating.count ? ` (${p.rating.count})` : ''}` : '—')),
      },
      { key: 'size', label: t('blocks.theme.size', 'Size'), values: list.map((p) => sizeFromName(p.name)) },
      {
        key: 'stock',
        label: t('blocks.theme.availability', 'Availability'),
        values: list.map((p) => ((p as { is_out_of_stock?: boolean }).is_out_of_stock ? no : yes)),
      },
    ];
  }, [items, en]);

  const title = t('blocks.theme.compare_products', 'Compare products');

  if (items === null) {
    return (
      <div className="container x-compare-page">
        <HookSlot name="product:list.start" />
        <h1 className="x-compare-page__title">{title}</h1>
        <p className="x-side-cart__note">{t('blocks.theme.loading', 'Loading…')}</p>
        <HookSlot name="product:list.end" />
      </div>
    );
  }

  if (items.length < 2) {
    return (
      <div className="container x-compare-page">
        <HookSlot name="product:list.start" />
        <h1 className="x-compare-page__title">{title}</h1>
        <p className="x-compare-page__empty">
          {en
            ? 'Add 2 to 4 products with the compare button on a product to see them side by side.'
            : 'أضف من 2 إلى 4 منتجات بزر «قارن» في المنتج عشان تشوفها جنب بعض.'}
        </p>
        <Link to="/" className="btn btn--primary">{t('blocks.theme.back_to_the_store', 'Back to the store')}</Link>
        <HookSlot name="product:list.end" />
      </div>
    );
  }

  const shown = visibleRows(rows, onlyDiff);

  return (
    <div className="container x-compare-page">
      <HookSlot name="product:list.start" />
      <div className="x-compare-page__top">
        <h1 className="x-compare-page__title">{title}</h1>
        <label className="x-compare-page__diff">
          <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />{' '}
          {t('blocks.theme.show_differences_only', 'Show differences only')}
        </label>
        <button type="button" className="x-compare-page__clear" onClick={() => clearCompare()}>
          {t('blocks.theme.clear_all', 'Clear all')}
        </button>
      </div>

      <HookSlot name="product:list.items.start" />
      <div className="x-compare-page__scroll">
        <table className="x-compare-page__table">
          <thead>
            <tr>
              <th scope="col" className="x-compare-page__label"><span className="sr-only">{t('blocks.theme.feature', 'Feature')}</span></th>
              {items.map((p) => (
                <th scope="col" key={String(p.id)} className="x-compare-page__product">
                  <button
                    type="button"
                    className="x-compare-page__remove"
                    onClick={() => removeCompare(Number(p.id))}
                    aria-label={`${t('blocks.theme.remove', 'Remove')} ${p.name}`}
                  >
                    <i className="sicon-cancel" aria-hidden="true" />
                  </button>
                  <Link to={p.url} className="x-compare-page__img">
                    <Image src={p.image?.url || ''} alt={p.name} width={160} height={160} />
                  </Link>
                  <Link to={p.url} className="x-compare-page__name">{p.name}</Link>
                  <div className="x-compare-page__price">
                    {format((p.is_on_sale && p.sale_price ? p.sale_price : p.price) as number)}
                    {p.is_on_sale && p.regular_price ? <del className="x-compare-page__old">{format(p.regular_price)}</del> : null}
                  </div>
                  <SallaAddProductButton
                    productId={p.id as number}
                    productStatus={p.status}
                    productType={p.type}
                    className="x-compare-page__add"
                    width="wide"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="x-compare-page__label">{r.label}</th>
                {r.values.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {onlyDiff && shown.length === 0 && (
          <p className="x-compare-page__empty">{t('blocks.theme.these_products_match_on_every_row', 'These products match on every row.')}</p>
        )}
      </div>
      <HookSlot name="product:list.items.end" />
      <HookSlot name="product:list.end" />
    </div>
  );
}
