/**
 * `cta-band` block — the closing call to action of a landing page: a title, a line of text and
 * up to two buttons on a brand-coloured band, or over an image.
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { choice, image, link, text } from '../../../lib/blockData';

const TONES = ['primary', 'secondary', 'dark'] as const;

export interface CtaBandProps {
  data: {
    title?: string;
    text?: string;
    button_text?: string;
    button_url?: unknown;
    second_button_text?: string;
    second_button_url?: unknown;
    tone?: unknown;
    image?: unknown;
    [key: string]: unknown;
  };
}

export const CtaBand = memo(function CtaBand({ data }: CtaBandProps) {
  const title = text(data.title);
  if (!title) return null;
  const tone = choice(data.tone, TONES, 'primary');
  const bg = image(data.image);
  const b1 = text(data.button_text);
  const u1 = link(data.button_url);
  const b2 = text(data.second_button_text);
  const u2 = link(data.second_button_url);
  return (
    <section className="container">
      <div className={`t-cta t-cta--${tone}${bg ? ' t-cta--image' : ''}`}>
        {bg && (
          <img
            className="t-cta__bg"
            src={getCdnImageUrl(bg, { width: 1280 }) ?? bg}
            alt=""
            width={1280}
            height={400}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="t-cta__copy">
          <h2 className="t-cta__title">{title}</h2>
          {text(data.text) && <p className="t-cta__text">{text(data.text)}</p>}
        </div>
        {((b1 && u1) || (b2 && u2)) && (
          <div className="t-cta__actions">
            {b1 && u1 && (
              <Link to={u1} className="t-btn t-btn--on-band">
                {b1}
              </Link>
            )}
            {b2 && u2 && (
              <Link to={u2} className="t-btn t-btn--ghost-on-band">
                {b2}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
});
