/**
 * A verification badge (e.g. the Saudi Business Center or Maroof), once in the footer
 * (slot `footer:end`). Image and link are the `badge_image` / `badge_url` theme settings;
 * nothing shows without an image.
 */
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { storeTools } from '../../lib/storeTools';

export function FooterBadge() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const s = storeTools(theme?.settings as Record<string, unknown> | undefined);
  if (!s.badgeImage) return null;
  const alt = t('blocks.theme.verified_badge', 'Verified store');
  const pic = <img src={s.badgeImage} alt={alt} width={120} height={120} loading="lazy" decoding="async" />;
  return (
    <div className="x-badge">
      {s.badgeUrl ? (
        <a href={s.badgeUrl} target="_blank" rel="noopener noreferrer" aria-label={alt}>
          {pic}
        </a>
      ) : (
        pic
      )}
    </div>
  );
}
