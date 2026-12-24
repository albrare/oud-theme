/**
 * Floating WhatsApp button (`whatsapp_number` + `whatsapp_float` settings), on phones and desktop.
 * On phones it sits above the bottom bar (`--twilight-bottom-inset`) and tucks aside while the
 * shopper scrolls down, so it never covers prices or buttons; it comes back on scroll up or
 * after two idle seconds.
 */
import { useEffect, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { storeTools, track, whatsappLink } from '../../lib/storeTools';

export function WhatsAppFloat() {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const s = storeTools(theme?.settings as Record<string, unknown> | undefined);
  const tucked = useTuckWhileScrollingDown();
  if (!s.whatsapp || !s.whatsappFloat) return null;
  const label = t('blocks.theme.whatsapp_chat', 'Chat with us on WhatsApp');
  return (
    <a className={`x-wa-float${tucked ? ' is-tucked' : ''}`} href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} onClick={() => track('whatsapp_float')}>
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
        <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3zm0 23.8c-1.95 0-3.86-.52-5.52-1.51l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.77 10.77 0 0 1 5.2 16c0-5.97 4.86-10.83 10.84-10.83 5.97 0 10.8 4.86 10.8 10.83 0 5.98-4.84 10.8-10.8 10.8zm5.93-8.1c-.32-.16-1.92-.95-2.22-1.06-.3-.1-.51-.16-.73.16-.21.33-.83 1.06-1.02 1.28-.19.21-.38.24-.7.08-.33-.16-1.38-.5-2.62-1.6-.97-.87-1.62-1.93-1.81-2.25-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.21-.33.32-.54.11-.22.05-.4-.03-.57-.08-.16-.73-1.76-1-2.4-.26-.63-.53-.55-.73-.56h-.62c-.21 0-.57.08-.86.4-.3.33-1.13 1.1-1.13 2.7 0 1.58 1.16 3.12 1.32 3.33.16.22 2.28 3.48 5.53 4.88.77.33 1.37.53 1.84.68.78.25 1.48.21 2.04.13.62-.1 1.92-.79 2.19-1.55.27-.76.27-1.41.19-1.55-.08-.13-.3-.21-.62-.37z" />
      </svg>
    </a>
  );
}

/** True while the shopper scrolls down; false again on scroll up or after `idleMs` idle. */
export function useTuckWhileScrollingDown(idleMs = 2000): boolean {
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let idle = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setTucked(y > last && y > 80);
      last = y;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setTucked(false), idleMs);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
    };
  }, [idleMs]);
  return tucked;
}
