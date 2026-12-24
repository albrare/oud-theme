/**
 * Image and voice search buttons in the header, beside the search icon. Drawn on the server so
 * the header icons never move after load; the voice button only goes when the browser can't do
 * speech recognition. Image search posts a 640px copy of the photo to the merchant's own search
 * service (`image_search_api` setting) and is hidden until that URL is set.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { storeTools, track } from '../../lib/storeTools';

interface FoundProduct {
  name?: string;
  url?: string;
  image?: string;
  img?: string;
  thumbnail?: string;
  price?: number;
  sale?: number;
}
type View = { state: 'idle' } | { state: 'busy' } | { state: 'error'; msg: string } | { state: 'done'; products: FoundProduct[]; query?: string };

function shrink(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 640 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function SearchTools() {
  const { locale, t } = useTranslation();
  const { theme } = useTwilight();
  const s = storeTools(theme?.settings as Record<string, unknown> | undefined);
  const en = locale === 'en';
  const imageSearch = s.imageSearch && /^https:\/\//.test(s.imageSearchApi);
  const [mounted, setMounted] = useState(false);
  const [listening, setListening] = useState(false);
  const [view, setView] = useState<View>({ state: 'idle' });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);
  if (!imageSearch && !s.voiceSearch) return null;

  const w = (typeof window === 'undefined' ? {} : window) as unknown as {
    SpeechRecognition?: new () => SpeechRec;
    webkitSpeechRecognition?: new () => SpeechRec;
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  // Before hydration we can't know, so the button is drawn; it goes only if the browser lacks it.
  const showVoice = s.voiceSearch && (!mounted || Boolean(Rec));
  const searchUrl = (q: string) => `/${locale || 'ar'}/search?q=${encodeURIComponent(q)}`;

  const voice = () => {
    if (!Rec) return;
    const r = new Rec();
    r.lang = en ? 'en-US' : 'ar-SA';
    r.interimResults = false;
    r.onresult = (e) => {
      const q = e.results?.[0]?.[0]?.transcript;
      if (q) window.location.assign(searchUrl(q));
    };
    r.onend = () => setListening(false);
    setListening(true);
    track('voice_search');
    try {
      r.start();
    } catch {
      setListening(false);
    }
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setView({ state: 'busy' });
    track('image_search');
    const data = await shrink(file);
    if (!data) return setView({ state: 'error', msg: t('blocks.theme.image_unreadable', "We couldn't read the image") });
    try {
      const res = await fetch(s.imageSearchApi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: data }) });
      if (!res.ok) throw new Error(String(res.status));
      const json = (await res.json()) as { products?: FoundProduct[]; queries?: string[] };
      const products = (json.products ?? []).slice(0, 6);
      const query = (json.queries ?? [])[0];
      if (!products.length && !query) {
        track('image_search_none');
        return setView({ state: 'error', msg: t('blocks.theme.image_no_match', "We couldn't recognise it. Try a clear photo of the product alone.") });
      }
      track('image_search_found');
      setView({ state: 'done', products, query });
    } catch {
      setView({ state: 'error', msg: t('blocks.theme.try_again', 'Something went wrong, please try again') });
    }
  };

  const money = (v?: number) =>
    v ? `${Number(v).toLocaleString(en ? 'en-US' : 'ar-SA')} ${t('blocks.theme.currency_sar', 'SAR')}` : '';

  return (
    <>
      {imageSearch && (
        <button type="button" className="header-action x-search-btn x-search-btn--image" onClick={() => fileRef.current?.click()} aria-label={t('blocks.theme.image_search', 'Search by image')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </button>
      )}
      {showVoice && (
        <button type="button" className={`header-action x-search-btn x-search-btn--voice${listening ? ' is-on' : ''}`} onClick={voice} aria-label={t('blocks.theme.voice_search', 'Voice search')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="9" y="2" width="6" height="12" rx="3" />
            <path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
          </svg>
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {mounted && view.state !== 'idle' && createPortal(
        <div className="x-img-ov" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setView({ state: 'idle' })}>
          <div className="x-img-box">
            <button type="button" className="x-img-x" aria-label={t('blocks.header.close', 'Close')} onClick={() => setView({ state: 'idle' })}>
              ×
            </button>
            {view.state === 'busy' && (
              <>
                <div className="x-spin" />
                <p>{t('blocks.theme.image_busy', 'Looking at your photo…')}</p>
              </>
            )}
            {view.state === 'error' && <p className="x-img-msg">{view.msg}</p>}
            {view.state === 'done' && (
              <>
                <h4>{t('blocks.theme.image_results', 'Closest to your photo')}</h4>
                <div className="x-img-grid">
                  {view.products.map((p, i) => {
                    const now = p.sale && p.sale > 0 && p.price && p.sale < p.price ? p.sale : p.price;
                    return (
                      <a key={i} className="x-img-card" href={p.url}>
                        <img src={p.image || p.img || p.thumbnail} alt={p.name ?? ''} width={120} height={120} loading="lazy" />
                        <span>{p.name}</span>
                        <b>{money(now)}</b>
                      </a>
                    );
                  })}
                </div>
                {view.query && (
                  <a className="x-btn" href={searchUrl(view.query)}>
                    {t('blocks.theme.all_results', 'All results:')}{' '}
                    {view.query}
                  </a>
                )}
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

interface SpeechRec {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results?: { [i: number]: { [j: number]: { transcript?: string } } } }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
