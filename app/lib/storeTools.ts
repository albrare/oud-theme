/**
 * Store tools — the theme's extra storefront features (WhatsApp button, wholesale requests,
 * delivery estimate, low-stock note, smart search ranking …), as plain helpers with no React,
 * so they are tested on their own. Everything store-specific is a merchant setting in
 * `twilight.json`; nothing here names a store.
 */

/* ===== Smart search (Arabic-aware ranking) ===== */

/** Arabic letters folded to one form (أ/إ/آ → ا, ة → ه, ى → ي …), diacritics and tatweel dropped. */
export const normAr = (s: string) =>
  String(s || '')
    .toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[^؀-ۿa-z0-9.]+/g, ' ')
    .trim();

const toLatinDigits = (s: string) => s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));

const searchTokens = (s: string) =>
  normAr(toLatinDigits(s))
    .split(/\s+/)
    .filter(Boolean)
    // «الـ» at the start of a word is not part of what the shopper looks for.
    .map((w) => (w.length > 3 && w.startsWith('ال') ? w.slice(2) : w));

function wordScore(w: string, nt: string[]): number {
  let best = 0;
  for (const t of nt) {
    const s =
      t === w
        ? 3
        : w.length >= 2 && t.startsWith(w)
          ? 2.6
          : t.length >= 3 && w.startsWith(t)
            ? 2.2
            : w.length >= 3 && t.includes(w)
              ? 2
              : 0;
    if (s > best) best = s;
  }
  return best;
}

/**
 * Search results order: names matching every word first, then the ones starting with the
 * first word, then the whole phrase, then the closest. Items that match nothing keep Salla's
 * order after them (nothing is dropped).
 */
export function rankSearch<T extends { name?: string }>(items: T[], q: string): T[] {
  const words = searchTokens(q);
  if (!words.length) return items;
  const phr = normAr(q);
  const rated = items.map((p, i) => {
    const nt = searchTokens(p.name ?? '');
    let m = 0;
    let sc = 0;
    for (const w of words) {
      const s = wordScore(w, nt);
      if (s) {
        m++;
        sc += s;
      }
    }
    const first = nt.findIndex((t) => wordScore(words[0], [t]) > 0);
    return {
      p,
      i,
      m,
      sc,
      ph: normAr(p.name ?? '').includes(phr) ? 1 : 0,
      w0: wordScore(words[0], nt) ? 1 : 0,
      first: first < 0 ? 99 : first,
    };
  });
  rated.sort(
    (a, b) => b.m - a.m || b.w0 - a.w0 || b.ph - a.ph || b.sc - a.sc || a.first - b.first || a.i - b.i
  );
  return rated.map((r) => r.p);
}

/** In-stock first — a stable sort that keeps Salla's order inside each group. */
export function availableFirst<T extends { is_out_of_stock?: boolean; is_available?: boolean }>(
  items: T[]
): T[] {
  const out = (p: T) => p.is_out_of_stock === true || p.is_available === false;
  return [...items.filter((p) => !out(p)), ...items.filter(out)];
}

/** A banner's alt text: its own title, else the store name (never a hard-coded store). */
export function bannerAlt(title: string | undefined, storeName?: string): string {
  const t = (title ?? '').replace(/<[^>]*>/g, '').trim();
  return t || (storeName ?? '').trim();
}

/* ===== Wholesale ===== */

type MenuLink = { id: number | string; title: string; url: string; children?: MenuLink[] };

/** The «Wholesale» menu item, or null when wholesale is off or has no page. */
export function wholesaleMenuItem(
  settings: Record<string, unknown> | undefined,
  title: string
): MenuLink | null {
  const s = storeTools(settings);
  if (!s.wholesaleEnabled || !s.wholesaleUrl || !s.wholesaleInMenu) return null;
  return { id: 'theme-wholesale', title, url: s.wholesaleUrl, children: [] };
}

/** Adds an item after «Blog» when there is one, else at the end, never twice. */
export function withMenuItem<T extends MenuLink>(items: T[], item: MenuLink | null): T[] {
  if (!item || items.some((i) => i.id === item.id || i.url === item.url)) return items;
  const at = items.findIndex((i) => i.id === 'blog' || /\/blog\/?$/.test(i.url));
  const out = [...items];
  out.splice(at >= 0 ? at + 1 : out.length, 0, item as T);
  return out;
}

/* ===== Settings ===== */

/** The store-tools settings from `twilight.json`, with their defaults. */
export interface StoreTools {
  /** Digits only, international format (9665…). Empty hides every WhatsApp button. */
  whatsapp: string;
  whatsappFloat: boolean;
  wholesaleEnabled: boolean;
  wholesaleWhatsapp: string;
  wholesaleUrl: string;
  wholesaleInMenu: boolean;
  wholesaleMinQty: number;
  shippingPolicyUrl: string;
  returnPolicyUrl: string;
  deliveryEnabled: boolean;
  deliveryMin: number;
  deliveryMax: number;
  /** Return window in days for the product structured data; 0 leaves the policy out. */
  returnDays: number;
  lowStock: number;
  trustBox: boolean;
  trustNoteTitle: string;
  trustNoteText: string;
  imageSearch: boolean;
  imageSearchApi: string;
  voiceSearch: boolean;
  clarityId: string;
  badgeImage: string;
  badgeUrl: string;
  iosAppId: string;
  llmsTxtUrl: string;
}

const digits = (v: string) => v.replace(/\D/g, '');

export function storeTools(s: Record<string, unknown> | undefined | null): StoreTools {
  const str = (k: string, d = '') =>
    typeof s?.[k] === 'string' && (s[k] as string).trim() ? (s[k] as string).trim() : d;
  const num = (k: string, d: number, min = 1) => {
    const n = Number(s?.[k]);
    return Number.isFinite(n) && n >= min ? Math.round(n) : d;
  };
  const bool = (k: string, d: boolean) => (s?.[k] === false ? false : s?.[k] === true ? true : d);
  const whatsapp = digits(str('whatsapp_number'));
  const deliveryMin = num('delivery_min_days', 1);
  const deliveryMax = Math.max(deliveryMin, num('delivery_max_days', 7));
  const image = s?.badge_image;
  return {
    whatsapp,
    whatsappFloat: bool('whatsapp_float', true),
    wholesaleEnabled: bool('wholesale_enabled', false),
    wholesaleWhatsapp: digits(str('wholesale_whatsapp')) || whatsapp,
    wholesaleUrl: str('wholesale_url'),
    wholesaleInMenu: bool('wholesale_in_menu', true),
    wholesaleMinQty: num('wholesale_min_qty', 6),
    shippingPolicyUrl: str('shipping_policy_url'),
    returnPolicyUrl: str('return_policy_url'),
    deliveryEnabled: bool('delivery_estimate', true),
    deliveryMin,
    deliveryMax,
    returnDays: num('return_days', 7, 0),
    lowStock: num('low_stock_threshold', 5, 0),
    trustBox: bool('trust_box', true),
    trustNoteTitle: str('trust_note_title'),
    trustNoteText: str('trust_note_text'),
    imageSearch: bool('image_search', false),
    imageSearchApi: str('image_search_api'),
    voiceSearch: bool('voice_search', true),
    clarityId: str('clarity_id'),
    badgeImage:
      typeof image === 'string'
        ? image.trim()
        : typeof (image as { url?: unknown } | null)?.url === 'string'
          ? ((image as { url: string }).url ?? '').trim()
          : '',
    badgeUrl: str('badge_url'),
    iosAppId: digits(str('ios_app_id')),
    llmsTxtUrl: /^https:\/\//.test(str('llms_txt_url')) ? str('llms_txt_url') : '',
  };
}

/** The WhatsApp chat link for a number (digits only), with an optional pre-filled message. */
export function whatsappLink(phone: string, text?: string): string {
  const base = `https://wa.me/${digits(phone)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** An analytics event (Clarity), without breaking the page when Clarity is not loaded. */
export function track(event: string) {
  try {
    (window as unknown as { clarity?: (...a: unknown[]) => void }).clarity?.('event', event);
  } catch {
    /* ignore */
  }
}
