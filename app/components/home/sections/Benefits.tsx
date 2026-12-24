/**
 * `benefits` block — a grid of store promises / product features: icon or image, title, text.
 * `style`: `cards` (boxed tiles), `plain` (icons in a row) or `numbered` (1, 2, 3 steps).
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { SectionHeading } from '../SectionHeading';
import { choice, count, image, itemLink, items, text } from '../../../lib/blockData';
import { settingValue } from '../../../preset';

const STYLES = ['cards', 'plain', 'numbered'] as const;

export interface BenefitsProps {
  data: { title?: string; subtitle?: string; style?: unknown; columns?: unknown; items?: unknown; [key: string]: unknown };
}

export const Benefits = memo(function Benefits({ data }: BenefitsProps) {
  const list = items(data.items)
    .map((i) => ({
      icon: text(i.icon),
      image: image(i.image),
      title: text(i.title),
      text: text(i.text),
      url: itemLink(i),
    }))
    .filter((i) => i.title || i.text);
  if (!list.length) return null;
  const style = choice(data.style, STYLES, 'cards');
  const columns = count(settingValue(data.columns), Math.min(4, list.length), 2, 4);
  return (
    <section className={`container t-benefits t-benefits--${style}`}>
      <SectionHeading title={text(data.title)} subtitle={text(data.subtitle)} />
      <ul className={`t-benefits__grid t-cols-${columns}`}>
        {list.map((b, k) => {
          const body = (
            <>
              <span className="t-benefits__icon" aria-hidden="true">
                {style === 'numbered' ? (
                  <b>{k + 1}</b>
                ) : b.image ? (
                  <img src={b.image} alt="" width={56} height={56} loading="lazy" decoding="async" />
                ) : (
                  <i className={b.icon || 'sicon-star2'} />
                )}
              </span>
              <span className="t-benefits__text">
                {b.title && <b className="t-benefits__title">{b.title}</b>}
                {b.text && <span className="t-benefits__desc">{b.text}</span>}
              </span>
            </>
          );
          return (
            <li key={k} className="t-benefits__item">
              {b.url ? (
                <Link to={b.url} className="t-benefits__link">
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
});
