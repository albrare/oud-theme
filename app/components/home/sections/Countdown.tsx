/**
 * `countdown` block — counts down to a date the merchant sets (an offer's real end), with a
 * title, text, optional image and a button. Before hydration the boxes show «–» at their final
 * size (no layout shift and no server/client mismatch). Once the date passes the block shows
 * the merchant's «ended» text, or hides — it never restarts or invents urgency.
 */
import { memo, useEffect, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { flag, image, link, parseDeadline, text, timeLeft } from '../../../lib/blockData';

export interface CountdownProps {
  data: {
    title?: string;
    subtitle?: string;
    deadline?: string;
    ended_text?: string;
    hide_when_ended?: unknown;
    image?: unknown;
    button_text?: string;
    button_url?: unknown;
    [key: string]: unknown;
  };
}

export const Countdown = memo(function Countdown({ data }: CountdownProps) {
  const { t } = useTranslation();
  const target = parseDeadline(data.deadline);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  if (!Number.isFinite(target)) return null;
  const left = now === null ? null : timeLeft(target, now);
  const ended = left?.done === true;
  if (ended && flag(data.hide_when_ended, true)) return null;

  const title = text(data.title);
  const subtitle = text(data.subtitle);
  const button = text(data.button_text);
  const url = link(data.button_url);
  const bg = image(data.image);
  const units: ['days' | 'hours' | 'minutes' | 'seconds', string][] = [
    ['days', t('blocks.theme.days', 'Days')],
    ['hours', t('blocks.theme.hours', 'Hours')],
    ['minutes', t('blocks.theme.minutes', 'Minutes')],
    ['seconds', t('blocks.theme.seconds', 'Seconds')],
  ];

  return (
    <section className={`container t-countdown${bg ? ' t-countdown--image' : ''}`}>
      <div className="t-countdown__box">
        {bg && (
          <img
            className="t-countdown__bg"
            src={getCdnImageUrl(bg, { width: 1280 }) ?? bg}
            alt=""
            width={1280}
            height={480}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="t-countdown__copy">
          {title && <h2 className="t-countdown__title">{title}</h2>}
          {subtitle && <p className="t-countdown__subtitle">{subtitle}</p>}
        </div>
        {ended ? (
          <p className="t-countdown__ended">{text(data.ended_text) || t('blocks.theme.offer_ended', 'This offer has ended')}</p>
        ) : (
          <div className="t-countdown__clock" role="timer" aria-live="off">
            {units.map(([key, label]) => (
              <span key={key} className="t-countdown__unit">
                <b>{left ? String(left[key]).padStart(2, '0') : '–'}</b>
                <small>{label}</small>
              </span>
            ))}
          </div>
        )}
        {button && url && !ended && (
          <Link to={url} className="t-btn t-btn--primary t-countdown__btn">
            {button}
          </Link>
        )}
      </div>
    </section>
  );
});
