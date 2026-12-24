/**
 * Microsoft Clarity, loaded after the first interaction or 4 seconds (never on the first paint).
 * The project id is the `clarity_id` theme setting; empty loads nothing.
 */
import { useEffect } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { storeTools } from '../../lib/storeTools';

export function Clarity() {
  const { theme } = useTwilight();
  const id = storeTools(theme?.settings as Record<string, unknown> | undefined).clarityId;

  useEffect(() => {
    const w = window as unknown as { clarity?: { q?: unknown[] } & ((...a: unknown[]) => void) };
    if (!id || w.clarity) return;
    let done = false;
    const load = () => {
      if (done) return;
      done = true;
      const q: unknown[] = [];
      const fn = ((...a: unknown[]) => q.push(a)) as ((...a: unknown[]) => void) & { q?: unknown[] };
      fn.q = q;
      w.clarity = fn;
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
      document.head.appendChild(s);
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
    const t = window.setTimeout(load, 4000);
    return () => {
      window.clearTimeout(t);
      events.forEach((e) => window.removeEventListener(e, load));
    };
  }, [id]);

  return null;
}
