/**
 * «قارن مع منتجات مشابهة» في صفحة المنتج.
 * جدول خفيف: المنتج الحالي + 3 منتجات مشابهة (من «منتجات مشابهة» في سلة).
 * يتحمّل لما يوصله العميل (RenderWhenVisible) — ما يأثر على أول تحميل.
 * بدون أي ذكر للشحن المجاني (سياسة المتجر).
 */
import { useEffect, useState } from 'react';
import { RenderWhenVisible, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { sameKind, sizeFromName as sizeOf } from '../../lib/compare';

type Loose = {
  id?: number | string;
  name?: string;
  url?: string;
  price?: unknown;
  sale_price?: unknown;
  is_on_sale?: boolean;
  is_out_of_stock?: boolean;
  image?: string | { url?: string; alt?: string };
  thumbnail?: string;
  rating?: { stars?: number; count?: number } | null;
  brand?: { name?: string } | null;
};

const imgOf = (p: Loose) => (typeof p.image === 'string' ? p.image : p.image?.url) || p.thumbnail || '';

function Table({ current }: { current: Loose }) {
  const { locale, t } = useTranslation();
  const { format } = useMoney();
  const en = locale === 'en';
  const [rows, setRows] = useState<Loose[] | null>(null);

  useEffect(() => {
    let alive = true;
    productApi
      .list({ source: 'related', sourceValue: Number(current.id), perPage: 12 })
      .then((res) => {
        if (!alive) return;
        // Salla's «similar products» can be anything in the store: keep the same kind only
        // (a chair next to chairs), and show no table rather than an unrelated one.
        const candidates = ((res.items ?? []) as unknown as Loose[]).filter((p) => p.id !== current.id && !p.is_out_of_stock);
        setRows(sameKind(current, candidates).slice(0, 3));
      })
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [current.id]);

  if (!rows || !rows.length) return null;
  const all: Loose[] = [current, ...rows];
  const price = (p: Loose) => {
    const v = p.is_on_sale && p.sale_price ? p.sale_price : p.price;
    return v != null ? format(v as Parameters<typeof format>[0]) : '—';
  };

  return (
    <section className="container x-compare" aria-label={t('blocks.theme.compare_with_similar_products', 'Compare with similar products')}>
      <h2 className="x-compare__t">{t('blocks.theme.compare_with_similar_products', 'Compare with similar products')}</h2>
      <div className="x-compare__scroll">
        <table className="x-compare__table">
          <thead>
            <tr>
              <th scope="col" />
              {all.map((p, i) => (
                <th key={String(p.id)} scope="col" className={i === 0 ? 'is-current' : ''}>
                  {imgOf(p) && <img src={imgOf(p)} alt={p.name ?? ''} width={88} height={88} loading="lazy" />}
                  <span>{i === 0 ? t('blocks.theme.this_product', 'This product') : p.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t('blocks.theme.price', 'Price')}</th>
              {all.map((p) => (
                <td key={String(p.id)}>{price(p)}</td>
              ))}
            </tr>
            {all.some((p) => sizeOf(p.name) !== '—') && (
            <tr>
              <th scope="row">{t('blocks.theme.size', 'Size')}</th>
              {all.map((p) => (
                <td key={String(p.id)}>{sizeOf(p.name)}</td>
              ))}
            </tr>
            )}
            <tr>
              <th scope="row">{t('blocks.theme.brand', 'Brand')}</th>
              {all.map((p) => (
                <td key={String(p.id)}>{p.brand?.name || '—'}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t('blocks.theme.rating', 'Rating')}</th>
              {all.map((p) => (
                <td key={String(p.id)}>{p.rating?.stars ? `★ ${p.rating.stars}${p.rating.count ? ` (${p.rating.count})` : ''}` : '—'}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" />
              {all.map((p, i) => (
                <td key={String(p.id)}>{i === 0 || !p.url ? null : <Link to={p.url} className="x-compare__link">{t('blocks.theme.view_product', 'View product')}</Link>}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CompareSimilar({ product }: { product: Product }) {
  return (
    <RenderWhenVisible estimatedHeight="0px">
      <Table current={product as unknown as Loose} />
    </RenderWhenVisible>
  );
}
