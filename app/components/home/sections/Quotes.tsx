/**
 * `quotes` block — customer words the merchant enters (name, city, text, optional stars).
 * Only what the merchant writes is shown: no generated or sample reviews ship with the theme.
 */
import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { SectionHeading } from '../SectionHeading';
import { choice, count, image, items, text } from '../../../lib/blockData';

const LAYOUTS = ['grid', 'single'] as const;

export interface QuotesProps {
  data: { title?: string; subtitle?: string; layout?: unknown; items?: unknown; [key: string]: unknown };
}

export const Quotes = memo(function Quotes({ data }: QuotesProps) {
  const { t } = useTranslation();
  const list = items(data.items)
    .map((i) => ({
      name: text(i.name),
      city: text(i.city),
      text: text(i.text),
      stars: count(i.stars, 0, 0, 5),
      avatar: image(i.avatar),
    }))
    .filter((q) => q.text && q.name);
  if (!list.length) return null;
  const layout = choice(data.layout, LAYOUTS, list.length === 1 ? 'single' : 'grid');
  return (
    <section className={`container t-quotes t-quotes--${layout}`}>
      <SectionHeading title={text(data.title)} subtitle={text(data.subtitle)} />
      <ul className="t-quotes__list">
        {list.map((q, k) => (
          <li key={k} className="t-quotes__item">
            <figure>
              {q.stars > 0 && (
                <p
                  className="t-quotes__stars"
                  aria-label={t('blocks.theme.stars_of_5', '{n} of 5 stars').replace('{n}', String(q.stars))}
                >
                  {'★'.repeat(q.stars)}
                  <span aria-hidden="true" className="t-quotes__stars-off">
                    {'★'.repeat(5 - q.stars)}
                  </span>
                </p>
              )}
              <blockquote className="t-quotes__text">{q.text}</blockquote>
              <figcaption className="t-quotes__who">
                {q.avatar && <img src={q.avatar} alt="" width={40} height={40} loading="lazy" decoding="async" />}
                <span>
                  <b>{q.name}</b>
                  {q.city && <small>{q.city}</small>}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
});
