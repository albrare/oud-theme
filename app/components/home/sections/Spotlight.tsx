/**
 * `product-spotlight` block — one product the merchant picks, shown large: its photo, name,
 * real price (and old price on sale), the merchant's selling points and add-to-cart. A product
 * with options links to its page to choose them. One list request, cached by React Query.
 */
import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { choice, items, productsSource, text } from '../../../lib/blockData';
import { discountPercent } from '../../../lib/cardExtras';

const SIDES = ['start', 'end'] as const;
const WIDTHS = [480, 768, 1080] as const;

type Loose = Product & {
  image?: { url?: string; alt?: string } | null;
  has_options?: boolean;
  options?: unknown[];
  is_out_of_stock?: boolean;
};

export interface SpotlightProps {
  data: {
    title?: string;
    eyebrow?: string;
    product?: unknown;
    points?: unknown;
    image_side?: unknown;
    [key: string]: unknown;
  };
}

export const Spotlight = memo(function Spotlight({ data }: SpotlightProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const src = productsSource(data.product);
  const firstId = Array.isArray(src?.source_value) ? src?.source_value[0] : src?.source_value;
  const { data: result, isSuccess } = useQuery({
    ...productApi.queries.list({
      source: 'selected' as ProductsListSource,
      sourceValue: firstId ? [firstId] : undefined,
      perPage: 1,
    }),
    enabled: !!firstId,
  });
  if (!firstId) return null;
  const p = result?.items?.[0] as Loose | undefined;
  if (isSuccess && !p) return null;

  const points = items(data.points)
    .map((i) => text(i.text))
    .filter(Boolean);
  const side = choice(data.image_side, SIDES, 'start');
  const img = p?.image?.url;
  const pct = p ? discountPercent(p) : null;
  const amount = p ? (p.is_on_sale && p.sale_price ? p.sale_price : p.price) : undefined;
  const hasOptions = !!(p?.has_options || p?.options?.length);

  return (
    <section className={`container t-spotlight t-spotlight--img-${side}`} aria-busy={!p}>
      <div className="t-spotlight__media">
        {img ? (
          <img
            src={getCdnImageUrl(img, { width: 1080 }) ?? img}
            srcSet={getCdnImageSrcSet(img, WIDTHS)}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt={p?.image?.alt || p?.name || ''}
            width={1080}
            height={1080}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="t-spotlight__placeholder" aria-hidden="true" />
        )}
        {pct ? (
          <span className="t-spotlight__badge">
            {t('blocks.theme.percent_off', '{pct}% off').replace('{pct}', String(pct))}
          </span>
        ) : null}
      </div>
      <div className="t-spotlight__copy">
        {text(data.eyebrow) && <p className="t-heading__eyebrow">{text(data.eyebrow)}</p>}
        {text(data.title) && <p className="t-spotlight__kicker">{text(data.title)}</p>}
        {p ? (
          <>
            <h2 className="t-spotlight__name">
              <Link to={p.url}>{p.name}</Link>
            </h2>
            {amount != null && (
              <p className="t-spotlight__price">
                <b>{format(amount as Parameters<typeof format>[0])}</b>
                {p.is_on_sale && p.regular_price ? <del>{format(p.regular_price)}</del> : null}
              </p>
            )}
            {points.length > 0 && (
              <ul className="t-spotlight__points">
                {points.map((pt, k) => (
                  <li key={k}>
                    <i className="sicon-check" aria-hidden="true" />
                    {pt}
                  </li>
                ))}
              </ul>
            )}
            <div className="t-spotlight__actions">
              {p.is_out_of_stock ? (
                <p className="t-spotlight__stock">{t('blocks.theme.out_of_stock', 'Out of stock')}</p>
              ) : hasOptions ? (
                <Link to={p.url} className="t-btn t-btn--primary">
                  {t('blocks.theme.choose_options', 'Choose options')}
                </Link>
              ) : (
                <SallaAddProductButton
                  productId={p.id as number}
                  productStatus={p.status}
                  productType={p.type}
                  width="wide"
                />
              )}
              <Link to={p.url} className="t-spotlight__more">
                {t('blocks.theme.view_full_details', 'View full details')}
              </Link>
            </div>
          </>
        ) : (
          <div className="t-spotlight__skeleton" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
    </section>
  );
});
