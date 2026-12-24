/**
 * `collection-rail` block — a scrolling row of the categories the merchant picks (image tiles)
 * or of products from a chosen source (the theme's product cards), with a heading and «view
 * all». Both are a native scroll row (the theme's ScrollCarousel), in the server HTML.
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { ScrollCarousel } from '../../common';
import { ProductsSlider } from '../ProductsSlider';
import { SectionHeading } from '../SectionHeading';
import { categories, choice, link, productsSource, text } from '../../../lib/blockData';

const MODES = ['categories', 'products'] as const;
const SHAPES = ['square', 'circle', 'tall'] as const;

export interface CollectionRailProps {
  data: {
    mode?: unknown;
    title?: string;
    subtitle?: string;
    categories?: unknown;
    products?: unknown;
    tile_shape?: unknown;
    display_all_url?: unknown;
    limit?: unknown;
    [key: string]: unknown;
  };
}

export const CollectionRail = memo(function CollectionRail({ data }: CollectionRailProps) {
  const { t } = useTranslation();
  const mode = choice(data.mode, MODES, 'categories');
  const title = text(data.title);
  const more = link(data.display_all_url);

  if (mode === 'products') {
    const src = productsSource(data.products);
    if (!src) return null;
    return (
      <section className="container t-rail t-rail--products">
        <ProductsSlider
          data={{
            products: src,
            title,
            limit: typeof data.limit === 'number' || typeof data.limit === 'string' ? data.limit : undefined,
            display_all_url: more,
          }}
        />
      </section>
    );
  }

  const cats = categories(data.categories);
  if (!cats.length) return null;
  const shape = choice(data.tile_shape, SHAPES, 'square');
  return (
    <section className={`container t-rail t-rail--categories t-rail--${shape}`}>
      <ScrollCarousel
        heading={<SectionHeading title={title} subtitle={text(data.subtitle)} moreUrl={more} />}
        prevLabel={t('blocks.home.reviews_prev', 'Previous')}
        nextLabel={t('blocks.home.reviews_next', 'Next')}
      >
        {cats.map((c) => (
          <div key={String(c.id ?? c.url)} className="t-rail__slide">
            <Link to={c.url!} className="t-rail__tile">
              <span className="t-rail__img">
                {c.image ? (
                  <img
                    src={getCdnImageUrl(c.image, { width: 480 }) ?? c.image}
                    alt=""
                    width={480}
                    height={shape === 'tall' ? 640 : 480}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <i className={c.icon || 'sicon-packed-box'} aria-hidden="true" />
                )}
              </span>
              <span className="t-rail__name">{c.name}</span>
            </Link>
          </div>
        ))}
      </ScrollCarousel>
    </section>
  );
});
