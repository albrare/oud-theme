/**
 * `hero` block — the theme's main banner, for the home page and landing pages.
 *
 * Three real layouts (`layout` field, default from the preset's `hero`):
 *  - `full`: a full-bleed image with the text over a scrim, aligned start/centre;
 *  - `split`: text on one side, the image on the other (stacked on phones);
 *  - `editorial`: a framed image with a text card overlapping its edge.
 *
 * The bundled demo image is an illustrative image (alt: `blocks.theme.hero_demo_alt`).
 *
 * One static image (no slider) so it is a fast LCP: the first block loads eagerly with
 * `fetchPriority="high"`, others lazily; the box keeps its ratio before the image arrives
 * (no layout shift). As the first block it renders an `<h1>` and marks itself `.hero--first`,
 * which lets the overlay header sit transparent over it (`preset.scss`).
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HERO_VARIANTS, PRESET, type HeroVariant } from '../../../preset';
import { choice, flag, image, link, text } from '../../../lib/blockData';
import { HERO_BANNER } from '../../../lib/heroBanner';

const WIDTHS = [480, 768, 1080, 1440, 1920] as const;
const ALIGNS = ['start', 'center'] as const;
const HEIGHTS = ['short', 'medium', 'tall'] as const;
const SIDES = ['start', 'end'] as const;

export interface HeroProps {
  data: {
    layout?: unknown;
    image?: unknown;
    mobile_image?: unknown;
    eyebrow?: string;
    title?: string;
    subtitle?: string;
    button_text?: string;
    button_url?: unknown;
    second_button_text?: string;
    second_button_url?: unknown;
    align?: unknown;
    height?: unknown;
    image_side?: unknown;
    overlay?: unknown;
    demo_image?: unknown;
    position?: number;
    priority?: boolean;
    [key: string]: unknown;
  };
}

export const Hero = memo(function Hero({ data }: HeroProps) {
  const { store } = useTwilight();
  const { t } = useTranslation();
  const layout: HeroVariant = choice(data.layout, HERO_VARIANTS, PRESET.hero);
  const src = image(data.image);
  const mobileSrc = image(data.mobile_image);
  // No uploaded image: the theme's bundled photo, unless the merchant turned `demo_image` off.
  const demo = !src && flag(data.demo_image, true);
  const eyebrow = text(data.eyebrow);
  const title = text(data.title);
  const subtitle = text(data.subtitle);
  const button = text(data.button_text);
  const url = link(data.button_url);
  const button2 = text(data.second_button_text);
  const url2 = link(data.second_button_url);
  const align = choice(data.align, ALIGNS, layout === 'full' ? 'center' : 'start');
  const height = choice(data.height, HEIGHTS, 'medium');
  const side = choice(data.image_side, SIDES, 'end');
  const scrim = flag(data.overlay, true);
  const position = data.position ?? 1;
  const first = position === 1;
  const priority = first || !!data.priority;
  if (!src && !demo && !title) return null;

  const Title = first ? 'h1' : 'h2';
  const alt = title || text(store?.name);
  // The bundled image is an illustrative image: its alt says so and what it shows (locales, AR/EN).
  const demoAlt = t('blocks.theme.hero_demo_alt', 'Illustrative image');
  const sizes = layout === 'full' ? '100vw' : '(min-width: 1024px) 50vw, 100vw';

  const picture = src ? (
    <picture className="hero__media">
      {mobileSrc && (
        <source
          media="(max-width: 767px)"
          srcSet={getCdnImageSrcSet(mobileSrc, WIDTHS) ?? mobileSrc}
          sizes="100vw"
        />
      )}
      <img
        src={getCdnImageUrl(src, { width: 1440 }) ?? src}
        srcSet={getCdnImageSrcSet(src, WIDTHS)}
        sizes={sizes}
        alt={alt}
        width={1440}
        height={layout === 'full' ? 720 : 1080}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
      />
    </picture>
  ) : demo ? (
    <picture className="hero__media">
      <source
        media="(max-width: 767px)"
        srcSet={HERO_BANNER.mobile}
        width={HERO_BANNER.mobileWidth}
        height={HERO_BANNER.mobileHeight}
      />
      <img
        className="hero__demo-img"
        src={HERO_BANNER.desktop}
        alt={demoAlt}
        width={HERO_BANNER.width}
        height={HERO_BANNER.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...(priority ? { fetchPriority: 'high' as const } : {})}
      />
    </picture>
  ) : null;

  const actions = (button && url) || (button2 && url2) ? (
    <div className="hero__actions">
      {button && url && (
        <Link to={url} className="t-btn t-btn--primary hero__btn">
          {button}
        </Link>
      )}
      {button2 && url2 && (
        <Link to={url2} className="t-btn t-btn--ghost hero__btn">
          {button2}
        </Link>
      )}
    </div>
  ) : null;

  const copy = (
    <div className="hero__copy">
      {eyebrow && <p className="hero__eyebrow">{eyebrow}</p>}
      {title && <Title className="hero__title">{title}</Title>}
      {subtitle && <p className="hero__subtitle">{subtitle}</p>}
      {actions}
    </div>
  );

  return (
    <section
      className={[
        'hero',
        `hero--${layout}`,
        `hero--h-${height}`,
        `hero--align-${align}`,
        `hero--img-${side}`,
        scrim ? 'hero--scrim' : '',
        src || demo ? '' : 'hero--no-image',
        demo ? 'hero--demo' : '',
        first ? 'hero--first' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {layout === 'full' ? (
        <div className="hero__stage">
          {picture}
          <div className="container hero__inner">{copy}</div>
        </div>
      ) : (
        <div className="container hero__inner">
          {picture}
          {copy}
        </div>
      )}
    </section>
  );
});
