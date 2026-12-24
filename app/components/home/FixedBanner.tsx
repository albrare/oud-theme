import { useStoreName } from '../../hooks/useStoreName';
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { bannerAlt } from '../../lib/storeTools';

/** CDN widths: phones (1x–3x) up to the 1200px container. */
const BANNER_WIDTHS = [480, 720, 960, 1200, 1600] as const;
/** The banner sits in `.container` (max 1200px, 1rem gutters on phones). */
const BANNER_SIZES = '(min-width: 1460px) 1440px, (min-width: 1280px) 1260px, calc(100vw - 20px)';

interface FixedBannerProps {
  data: {
    url?: string;
    title?: string;
    image?: { url?: string; small_url?: string; alt?: string };
    /** Set by the engine renderer (`data.priority`) for the first three blocks. */
    priority?: boolean;
    position?: number;
  };
}

/**
 * Theme fork of the engine `fixed-banner` block. The engine sends the merchant's
 * original upload (≈290KB, the home page's LCP on phones in PageSpeed); this one asks
 * the Salla CDN for a resized WebP/AVIF that fits the screen, and as the top block it
 * loads eagerly with high priority. Upgrade notes: `FORKS.md`.
 */
export const FixedBanner = memo(function FixedBanner({ data }: FixedBannerProps) {
  const image = data.image?.url;
  // The engine passes `priority` inside `data` (its own FixedBanner reads a prop that is
  // never set, so the banner always loaded lazy). Only the top block is the LCP image.
  const priority = !!data.priority && (data.position ?? 1) === 1;
  const { locale } = useTranslation();
  const storeName = useStoreName();
  if (!image) return null;

  // A describing alt (Google Images) instead of the engine's "fixed banner".
  const altText = data.image?.alt?.trim() || bannerAlt(data.title, storeName);
  const smallUrl = data.image?.small_url;
  const smallSrcSet = getCdnImageSrcSet(smallUrl, BANNER_WIDTHS) ?? smallUrl;

  return (
    <div className="container">
      <Link
        to={data.url || '#'}
        className="banner banner--fixed overflow-hidden"
        aria-label={`Banner ${altText}`}
      >
        <picture>
          {smallSrcSet && (
            <source media="(max-width: 767px)" srcSet={smallSrcSet} sizes={BANNER_SIZES} />
          )}
          <img
            width="1200"
            height="300"
            src={getCdnImageUrl(image, { width: 1200 }) ?? image}
            srcSet={getCdnImageSrcSet(image, BANNER_WIDTHS)}
            sizes={BANNER_SIZES}
            alt={altText}
            style={{ maxWidth: '100%', objectFit: 'contain' }}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            {...(priority ? { fetchPriority: 'high' as const } : {})}
          />
        </picture>
      </Link>
    </div>
  );
});
