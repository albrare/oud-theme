/**
 * `scent-notes` (Anbar) — «هرم العطر»: a perfume's top, heart and base notes beside its photo,
 * on a dark band, with an optional link to the product. The merchant writes the notes
 * (comma-separated); nothing is invented.
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { SectionHeading } from '../SectionHeading';
import { choice, image, link, text } from '../../../lib/blockData';

const SIDES = ['start', 'end'] as const;
const WIDTHS = [480, 768, 1080] as const;

/** «عود، عنبر، مسك» → ['عود', 'عنبر', 'مسك'] (Arabic or Latin commas, or new lines). */
export function splitNotes(raw: unknown): string[] {
  return text(raw)
    .split(/[,،\n]+/)
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export interface ScentNotesProps {
  data: {
    title?: string;
    subtitle?: string;
    perfume_name?: string;
    image?: unknown;
    top_notes?: string;
    heart_notes?: string;
    base_notes?: string;
    button_text?: string;
    button_url?: unknown;
    image_side?: unknown;
    [key: string]: unknown;
  };
}

export const ScentNotes = memo(function ScentNotes({ data }: ScentNotesProps) {
  const { t } = useTranslation();
  const tiers = [
    { key: 'top', label: t('blocks.theme.notes_top', 'Top notes'), hint: t('blocks.theme.notes_top_hint', 'The first impression'), notes: splitNotes(data.top_notes) },
    { key: 'heart', label: t('blocks.theme.notes_heart', 'Heart notes'), hint: t('blocks.theme.notes_heart_hint', 'The character'), notes: splitNotes(data.heart_notes) },
    { key: 'base', label: t('blocks.theme.notes_base', 'Base notes'), hint: t('blocks.theme.notes_base_hint', 'What stays on the skin'), notes: splitNotes(data.base_notes) },
  ].filter((tier) => tier.notes.length);
  if (!tiers.length) return null;
  const src = image(data.image);
  const name = text(data.perfume_name);
  const button = text(data.button_text);
  const url = link(data.button_url);
  const side = choice(data.image_side, SIDES, 'start');
  return (
    <section className={`oud-notes oud-dark oud-notes--img-${side}`}>
      <div className="container oud-notes__inner">
        {src && (
          <div className="oud-notes__media">
            <img
              src={getCdnImageUrl(src, { width: 1080 }) ?? src}
              srcSet={getCdnImageSrcSet(src, WIDTHS)}
              sizes="(min-width: 1024px) 45vw, 100vw"
              alt={name || text(data.title)}
              width={1080}
              height={1350}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="oud-notes__copy">
          <SectionHeading title={text(data.title)} subtitle={text(data.subtitle)} eyebrow={name} />
          <ol className="oud-notes__tiers">
            {tiers.map((tier, k) => (
              <li key={tier.key} className={`oud-notes__tier oud-notes__tier--${tier.key}`}>
                <span className="oud-notes__step" aria-hidden="true">
                  {k + 1}
                </span>
                <div>
                  <h3 className="oud-notes__label">
                    {tier.label}
                    <small>{tier.hint}</small>
                  </h3>
                  <ul className="oud-notes__chips">
                    {tier.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          {button && url && (
            <Link to={url} className="t-btn oud-btn-gold">
              {button}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
});
