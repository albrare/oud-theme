/**
 * `scent-finder` (Anbar) — «اختر عطرك»: the shopper picks a scent family or occasion (tabs the
 * merchant defines: name, short description, image, link to a category or tag) and sees it
 * described with a button to shop it. Works without JavaScript too: every family's link is in
 * the server HTML; the tabs only switch which one is shown large.
 */
import { memo, useId, useState, type KeyboardEvent } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { SectionHeading } from '../SectionHeading';
import { image, itemLink, items, text } from '../../../lib/blockData';

export interface ScentFinderProps {
  data: { title?: string; subtitle?: string; families?: unknown; button_text?: string; [key: string]: unknown };
}

export const ScentFinder = memo(function ScentFinder({ data }: ScentFinderProps) {
  const { t, isRTL } = useTranslation();
  const baseId = useId();
  const families = items(data.families)
    .map((f) => ({
      name: text(f.name),
      text: text(f.text),
      mood: text(f.mood),
      image: image(f.image),
      url: itemLink(f),
    }))
    .filter((f) => f.name);
  const [active, setActive] = useState(0);
  if (!families.length) return null;
  const current = families[Math.min(active, families.length - 1)];
  const cta = text(data.button_text) || t('blocks.theme.shop_family', 'Shop this family');

  // Arrow keys move between tabs (WAI-ARIA tabs pattern), honouring the page direction.
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = isRTL === false ? 'ArrowRight' : 'ArrowLeft';
    const back = isRTL === false ? 'ArrowLeft' : 'ArrowRight';
    let next = index;
    if (e.key === forward) next = (index + 1) % families.length;
    else if (e.key === back) next = (index - 1 + families.length) % families.length;
    else return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <section className="container oud-finder">
      <SectionHeading title={text(data.title)} subtitle={text(data.subtitle)} />
      <div className="oud-finder__tabs" role="tablist" aria-label={text(data.title) || cta}>
        {families.map((f, i) => (
          <button
            key={f.name}
            id={`${baseId}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={`oud-finder__tab${i === active ? ' is-active' : ''}`}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {f.name}
          </button>
        ))}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="oud-finder__panel oud-dark"
      >
        <div className="oud-finder__media">
          {current.image ? (
            <img
              key={current.image}
              src={getCdnImageUrl(current.image, { width: 960 }) ?? current.image}
              alt={current.name}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span className="oud-finder__mark" aria-hidden="true">
              {current.name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="oud-finder__copy">
          {current.mood && <p className="t-heading__eyebrow">{current.mood}</p>}
          <h3 className="oud-finder__name">{current.name}</h3>
          {current.text && <p className="oud-finder__text">{current.text}</p>}
          {current.url && (
            <Link to={current.url} className="t-btn oud-btn-gold">
              {cta}
            </Link>
          )}
        </div>
      </div>
      {/* Every family's link stays in the HTML for search engines and no-JS visitors. */}
      <ul className="sr-only">
        {families
          .filter((f) => f.url)
          .map((f) => (
            <li key={f.name}>
              <Link to={f.url}>{f.name}</Link>
            </li>
          ))}
      </ul>
    </section>
  );
});
