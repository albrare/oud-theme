/**
 * `image-text` block — an image beside a title, text, bullet points and a button; the image
 * goes on the start or end side (stacked on phones), on the page or a tinted band.
 */
import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageSrcSet, getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { choice, flag, image, items, link, text } from '../../../lib/blockData';

const SIDES = ['start', 'end'] as const;
const WIDTHS = [480, 768, 1080] as const;

export interface ImageTextProps {
  data: {
    image?: unknown;
    eyebrow?: string;
    title?: string;
    text?: string;
    points?: unknown;
    button_text?: string;
    button_url?: unknown;
    image_side?: unknown;
    tinted?: unknown;
    [key: string]: unknown;
  };
}

export const ImageText = memo(function ImageText({ data }: ImageTextProps) {
  const src = image(data.image);
  const title = text(data.title);
  const body = text(data.text);
  if (!src && !title && !body) return null;
  const points = items(data.points)
    .map((p) => text(p.text))
    .filter(Boolean);
  const button = text(data.button_text);
  const url = link(data.button_url);
  const side = choice(data.image_side, SIDES, 'start');
  const tinted = flag(data.tinted, false);
  return (
    <section className={`t-split t-split--img-${side}${tinted ? ' t-band' : ''}`}>
      <div className="container t-split__inner">
        {src && (
          <div className="t-split__media">
            <img
              src={getCdnImageUrl(src, { width: 1080 }) ?? src}
              srcSet={getCdnImageSrcSet(src, WIDTHS)}
              sizes="(min-width: 1024px) 50vw, 100vw"
              alt={title}
              width={1080}
              height={810}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
        <div className="t-split__copy">
          {text(data.eyebrow) && <p className="t-heading__eyebrow">{text(data.eyebrow)}</p>}
          {title && <h2 className="t-split__title">{title}</h2>}
          {body && <p className="t-split__text">{body}</p>}
          {points.length > 0 && (
            <ul className="t-split__points">
              {points.map((p, k) => (
                <li key={k}>
                  <i className="sicon-check" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          )}
          {button && url && (
            <Link to={url} className="t-btn t-btn--primary">
              {button}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
});
