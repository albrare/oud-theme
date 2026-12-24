import type { ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

export interface SectionHeadingProps {
  title?: string;
  subtitle?: string;
  /** Small label above the title (used by the `eyebrow` title style). */
  eyebrow?: string;
  /** «View all» link. */
  moreUrl?: string;
  moreLabel?: string;
  /** Extra content at the heading's end (arrows, tabs). */
  aside?: ReactNode;
  /** Heading level: sections are `h2`; a first-block hero uses its own `h1`. */
  as?: 'h2' | 'h3';
  className?: string;
}

/**
 * The shared section heading of the theme blocks. Its look follows the preset's title style
 * (`.t-titles--plain|underline|centered|eyebrow` on `.app-inner`, `preset.scss`), so every
 * block heading in a theme matches without per-block settings.
 */
export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  moreUrl,
  moreLabel,
  aside,
  as = 'h2',
  className,
}: SectionHeadingProps) {
  const { t } = useTranslation();
  if (!title && !subtitle && !moreUrl && !aside) return null;
  const Title = as;
  return (
    <div className={`t-heading${className ? ` ${className}` : ''}`}>
      <div className="t-heading__text">
        {eyebrow && <p className="t-heading__eyebrow">{eyebrow}</p>}
        {title && <Title className="t-heading__title">{title}</Title>}
        {subtitle && <p className="t-heading__subtitle">{subtitle}</p>}
      </div>
      {(moreUrl || aside) && (
        <div className="t-heading__aside">
          {aside}
          {moreUrl && (
            <Link to={moreUrl} className="t-heading__more">
              {moreLabel || t('blocks.home.display_all', 'View All')}
              <i className="sicon-arrow-left rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
