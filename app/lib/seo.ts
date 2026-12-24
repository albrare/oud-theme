/**
 * Server-side SEO.
 *
 * Title, description and structured-data rules for category, brand, product, custom pages and
 * the 404 page. Everything goes through `withHead`, so it is in the server HTML before any
 * JavaScript. The store's name and contacts come from the store data, never from the code.
 */
import type { HeadDescriptor } from '@salla.sa/twilight-theme-engine/utils/head';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { availableFirst, storeTools } from './storeTools';

export type Locale = 'ar' | 'en' | string;

/** نصوص سيو تصنيف واحد بلغة واحدة. كل الحقول اختيارية. */
export interface ListingSeo {
  /** The SEO title as written. « | <store name>» is added when it doesn't name the store. */
  title?: string;
  /** وصف السيو (meta description). */
  description?: string;
  /** عنوان قسم النص التعريفي الظاهر في الصفحة (h2). */
  heading?: string;
  /** النص التعريفي، HTML يظهر في الصفحة. */
  intro?: string;
  /** الأسئلة الشائعة الظاهرة في الصفحة، وFAQPage يطابقها. */
  faq?: FaqItem[];
}

export interface FaqItem {
  q: string;
  a: string;
}

/** A listing loader's data plus the theme's optional SEO texts for the page. */
export type ThemeListData = ProductListLoaderData & { seoExtra?: ListingSeo | null };

export const DESCRIPTION_MAX = 155;

/**
 * The short store name used as the title suffix: the store's name, cut before a tagline
 * («Store | tagline», «Store - tagline»), so titles stay short in Google.
 */
export function brandSuffix(ctx: HeadCtx | null | undefined): string {
  const name = plainText(ctx?.settings?.store?.name);
  return name.split(/\s[|\-–—]\s/)[0].trim();
}

const normalizeName = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * The page title: the SEO title as written, plus « | <store>» when it doesn't already name
 * the store. An empty SEO title falls back to the page name. No store name, no suffix.
 */
export function seoTitle(raw: string | null | undefined, name: string | null | undefined, suffix?: string): string {
  const brand = (suffix ?? '').trim();
  const base = plainText(raw) || plainText(name);
  if (!base) return brand;
  if (!brand || normalizeName(base).includes(normalizeName(brand))) return base;
  return `${base} | ${brand}`;
}

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&lt;': '‹',
  '&gt;': '›',
};

/** نص بدون وسوم HTML، بمسافات مرتبة. `<` المتبقي يتبدل عشان ما يكسر سكربت JSON-LD. */
export function plainText(html: string | null | undefined): string {
  if (!html) return '';
  return String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>|<\/?(p|div|li|ul|ol|h[1-6]|tr|td|th|table|section|article|blockquote)\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? ' ')
    .replace(/[<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** يقص النص على حد كلمة بدون ما يتعدى `max` حرف. */
export function clip(text: string, max = DESCRIPTION_MAX): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : text.slice(0, max)).replace(/[\s،,.:;\-–—]+$/, '');
}

/** A leading «Description:» label at the start of a product description: useless in Google. */
const LEADING_LABEL = /^[\p{Extended_Pictographic}️\s]*(?:وصف المنتج|الوصف|description)(?=[\s:：-]|$)\s*[:：-]?\s*/iu;

export function seoDescription(raw: string | null | undefined, pageText: string | null | undefined): string {
  return clip(plainText(raw)) || clip(plainText(pageText).replace(LEADING_LABEL, ''));
}

function fallbackDescription(name: string, store: string, locale?: Locale): string {
  if (!name) return '';
  if (locale === 'en') return store ? `Shop ${name} online at ${store}.` : `Shop ${name} online.`;
  return store ? `تسوّق ${name} أونلاين من ${store}.` : `تسوّق ${name} أونلاين.`;
}

const AVAILABILITY = {
  in: 'https://schema.org/InStock',
  out: 'https://schema.org/OutOfStock',
};

function productPrice(p: Product): number | undefined {
  const value = Number(p.price_as_float ?? p.price);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

/** ItemList بمنتجات الصفحة الظاهرة، بنفس ترتيب العرض (المتوفر أولًا). */
export function itemListJsonLd(products: Product[], url?: string): Record<string, unknown> {
  return {
    '@type': 'ItemList',
    ...(url && { url }),
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => {
      const price = productPrice(p);
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: plainText(p.name),
          url: p.url,
          ...(p.image?.url && { image: p.image.url }),
          ...(price !== undefined && {
            offers: {
              '@type': 'Offer',
              url: p.url,
              price,
              priceCurrency: p.currency || 'SAR',
              availability: p.is_out_of_stock || p.is_available === false ? AVAILABILITY.out : AVAILABILITY.in,
            },
          }),
        },
      };
    }),
  };
}

export function faqJsonLd(faq: FaqItem[] | undefined): Record<string, unknown> | null {
  const items = cleanFaq(faq);
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: plainText(i.q),
      acceptedAnswer: { '@type': 'Answer', text: plainText(i.a) },
    })),
  };
}

export function cleanFaq(faq: FaqItem[] | undefined | null): FaqItem[] {
  return (faq ?? []).filter((i) => i && plainText(i.q) && plainText(i.a));
}

export interface HeadCtx {
  locale?: string;
  settings?: { store?: { url?: string; name?: string } } | null;
}

/** The theme's merchant settings, when the request context carries them (read loosely). */
function themeSettingsOf(ctx: HeadCtx): Record<string, unknown> | undefined {
  const settings = ctx.settings as { theme?: { settings?: unknown } | null } | null | undefined;
  const value = settings?.theme?.settings;
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : undefined;
}

type BrandEntity = { name?: string; description?: string; banner?: string | null; logo?: string; metadata?: { title?: string; description?: string } };
type CategoryEntity = { name?: string; description?: string; image?: string | null };

/**
 * يوسّع head المحرك لصفحات التصنيف والماركة:
 * العنوان واللاحقة، والوصف الخاص بالصفحة، وOG/Twitter مطابقة، وJSON-LD
 * (CollectionPage + ItemList، وFAQPage إذا فيه أسئلة). BreadcrumbList يطلعه مكوّن المسار في المحرك.
 */
export function listingHead(head: HeadDescriptor, ctx: HeadCtx, data: ThemeListData): HeadDescriptor {
  const locale = ctx.locale;
  const suffix = brandSuffix(ctx);
  const isBrand = data.source.type === 'brands';
  const entity = (data.source.entity ?? {}) as BrandEntity & CategoryEntity;
  const seo = data.seoExtra ?? {};
  const name = plainText(entity.name) || plainText(data.page?.title);

  const title = seoTitle(seo.title ?? (isBrand ? entity.metadata?.title : undefined), name, suffix);
  const description =
    seoDescription(seo.description ?? (isBrand ? entity.metadata?.description : undefined), seo.intro || entity.description) ||
    fallbackDescription(name, suffix, locale) ||
    head.description ||
    '';

  const canonical = head.canonical;
  const image = head.openGraph?.images ?? (isBrand ? entity.banner || entity.logo || undefined : entity.image || undefined);
  const twitterImage = typeof image === 'string' ? image : undefined;
  const products = availableFirst(data.products ?? []);

  const collection: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: plainText(seo.title) || name,
    description,
    ...(canonical && { url: canonical, '@id': canonical }),
    inLanguage: locale === 'en' ? 'en' : 'ar',
    ...(ctx.settings?.store?.url && {
      isPartOf: { '@type': 'WebSite', ...(suffix && { name: suffix }), url: ctx.settings.store.url },
    }),
    ...(twitterImage && { primaryImageOfPage: twitterImage }),
    ...(products.length > 0 && { mainEntity: itemListJsonLd(products, canonical) }),
  };
  const faq = faqJsonLd(seo.faq);

  return {
    ...head,
    title,
    appendStoreTitle: false,
    description,
    openGraph: { ...head.openGraph, type: 'website', title, description, ...(image && { images: image }) },
    twitter: {
      ...head.twitter,
      card: 'summary_large_image',
      title,
      description,
      ...(twitterImage && { images: twitterImage }),
    },
    jsonLd: faq ? [collection, faq] : collection,
  };
}

type ProductEntity = Product & {
  description?: string;
  metadata?: { title?: string; description?: string } | null;
};

const TITLE_MAX = 70;
const STOP_WORDS = new Set(['في', 'من', 'على', 'مع', 'عن', 'إلى', 'الى', 'و', 'أو', 'او', 'ل', 'ب', 'بـ', 'لـ', 'حتى', 'بين', 'ذو', 'ذات', '-', '–', '|', '،', '(', ')', '+', '&']);
const trimEdges = (s: string) => s.replace(/[\s\-–|،,(+&]+$/, '').replace(/^[\s\-–|،,)]+/, '').replace(/\s+/g, ' ').trim();

/** اسم منتج طويل يتقصّر لعنوان قوقل (≈50 حرف): قبل أول قوس أو فاصل، وإلا على حد كلمة بدون حروف جر في الآخر. */
export function shortProductName(name: string): string {
  const n = plainText(name);
  const cut = n.match(/\s\(|\(|\s–\s|\s\|\s|\s-\s|،/);
  if (cut?.index !== undefined) {
    const head = trimEdges(n.slice(0, cut.index));
    if (head.length >= 18 && head.length <= 50) return head;
  }
  const out: string[] = [];
  for (const w of n.replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim().split(' ')) {
    if ([...out, w].join(' ').length > 50) break;
    out.push(w);
  }
  while (out.length > 1 && STOP_WORDS.has(out[out.length - 1])) out.pop();
  return trimEdges(out.join(' ')) || n.slice(0, 50);
}

/**
 * The return policy for the product Offer, from the theme settings (`return_days`). Only the
 * window the merchant states; nothing when the setting is 0 or the settings aren't reachable.
 */
export function returnPolicy(days: number): Record<string, unknown> | null {
  if (!(days > 0)) return null;
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'SA',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: days,
    returnMethod: 'https://schema.org/ReturnByMail',
  };
}
const NEW_CONDITION = 'https://schema.org/NewCondition';

/**
 * Delivery time inside Saudi Arabia for the product Offer, from the theme's delivery-estimate
 * settings. No shipping rate: it depends on the order and the city.
 */
export function shippingDetails(min: number, max: number): Record<string, unknown> {
  return {
    '@type': 'OfferShippingDetails',
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'SA' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
      transitTime: { '@type': 'QuantitativeValue', minValue: min, maxValue: max, unitCode: 'DAY' },
    },
  };
}

/**
 * The product page: a short « | store» suffix instead of Salla's full store title (long names
 * shortened), a 155-character description on a word boundary, and in JSON-LD the right Offer
 * price (the engine sets `sale_price` to 0 or null with no sale), new condition, and — when the
 * merchant set them — the return window and delivery time.
 */
export function productHead(head: HeadDescriptor, ctx: HeadCtx, data: { product?: ProductEntity }): HeadDescriptor {
  const product = data?.product;
  if (!product) return head;
  const suffix = brandSuffix(ctx);
  // The product's own SEO title and description in Salla first, else its name and description.
  const meta = product.metadata ?? undefined;
  let title = seoTitle(meta?.title, product.name, suffix);
  if (!plainText(meta?.title) && title.length > TITLE_MAX) {
    title = seoTitle(undefined, shortProductName(product.name), suffix);
  }
  const themeSettings = themeSettingsOf(ctx);
  const tools = themeSettings ? storeTools(themeSettings) : null;
  const policy = tools ? returnPolicy(tools.returnDays) : null;
  const shipping = tools?.deliveryEnabled ? shippingDetails(tools.deliveryMin, tools.deliveryMax) : null;
  const description = seoDescription(meta?.description, product.description) || head.description || '';
  const price = productPrice(product);

  let jsonLd = head.jsonLd;
  if (jsonLd && !Array.isArray(jsonLd)) {
    const offers = (jsonLd.offers ?? {}) as Record<string, unknown>;
    jsonLd = {
      ...jsonLd,
      name: plainText(product.name),
      description,
      itemCondition: NEW_CONDITION,
      offers: {
        ...offers,
        ...(price !== undefined ? { price } : {}),
        itemCondition: NEW_CONDITION,
        ...(policy && { hasMerchantReturnPolicy: policy }),
        ...(shipping && { shippingDetails: shipping }),
      },
    };
  }

  return {
    ...head,
    title,
    appendStoreTitle: false,
    description,
    openGraph: { ...head.openGraph, title, description },
    twitter: { ...head.twitter, card: 'summary_large_image', title, description },
    jsonLd,
  };
}

/** الصفحات التعريفية: عنوان السيو المكتوب (المحرك يقراه من `page.metadata`) مع اللاحقة القصيرة. */
export function pageHead(
  head: HeadDescriptor,
  ctx: HeadCtx,
  data: { page?: { title?: string; content?: string; metadata?: { title?: string; description?: string } } }
): HeadDescriptor {
  const page = data?.page;
  if (!page) return head;
  const title = seoTitle(page.metadata?.title, page.title, brandSuffix(ctx));
  const description = seoDescription(page.metadata?.description, page.content) || head.description || '';
  const faq = faqJsonLd(faqFromHtml(page.content));
  return {
    ...head,
    title,
    appendStoreTitle: false,
    description,
    openGraph: { ...head.openGraph, title, description },
    twitter: { ...head.twitter, card: 'summary_large_image', title, description },
    ...(faq && { jsonLd: faq }),
  };
}

/**
 * أسئلة مكتوبة في محتوى صفحة كعنوان `<h3>` ينتهي بـ«؟» وبعده جوابه (مثل صفحة «من نحن»)،
 * فـFAQPage يطابق الظاهر في الصفحة.
 */
export function faqFromHtml(html: string | null | undefined): FaqItem[] {
  if (!html) return [];
  const out: FaqItem[] = [];
  const re = /<h3[^>]*>([\s\S]*?)<\/h3>\s*<(p|div|ul|ol)[^>]*>([\s\S]*?)<\/\2>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const q = plainText(m[1]);
    const a = plainText(m[3]);
    if (/؟$/.test(q) && a.length > 10) out.push({ q, a });
  }
  return out;
}

// ---------- System pages ----------

/**
 * Titles and intros for the generic product lists (`/products?source=…`) and testimonials.
 * Empty in the core: a theme may add store-neutral texts here. Keys: `offers`, `sales`,
 * `testimonials`.
 */
export const SYSTEM_PAGES: Record<string, ListingSeo> = {};

export function systemPageSeo(key: string | undefined, locale?: string): ListingSeo | null {
  if (!key || locale === 'en') return null;
  return SYSTEM_PAGES[key] ?? null;
}

/** عنوان ووصف ثابتين لصفحة نظام (التقييمات)، مع OG مطابق. */
export function fixedHead(head: HeadDescriptor, seo: ListingSeo | null): HeadDescriptor {
  if (!seo?.title) return head;
  const title = seo.title;
  const description = seo.description || head.description || '';
  return {
    ...head,
    title,
    appendStoreTitle: false,
    description,
    openGraph: { ...head.openGraph, title, description },
    twitter: { ...head.twitter, card: 'summary_large_image', title, description },
  };
}

/** صفحات ما تنأرشف (السلة وصفحة الكاتب). */
export const noindexHead = (head: HeadDescriptor): HeadDescriptor => ({ ...head, robots: 'noindex, follow' });

// ---------- المدونة ----------

type ArticleLike = {
  name?: string;
  description?: string;
  image?: string;
  url?: string;
  created_at?: unknown;
  meta?: { title?: string; description?: string; og_image?: string };
};

function isoDate(value: unknown): string | undefined {
  const raw = typeof value === 'string' ? value : (value as { date?: string } | null)?.date;
  if (!raw) return undefined;
  const d = new Date(raw.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

/** مقال المدونة: عنوانه ووصفه هو (مو الرئيسية)، og:type=article، وبيانات BlogPosting. */
export function blogHead(head: HeadDescriptor, ctx: HeadCtx, data: { article?: ArticleLike }): HeadDescriptor {
  const article = data?.article;
  if (!article) return head;
  const suffix = brandSuffix(ctx);
  let title = seoTitle(article.meta?.title, article.name, suffix);
  if (title.length > TITLE_MAX) title = seoTitle(undefined, clip(plainText(article.meta?.title || article.name), 50), suffix);
  const description = seoDescription(article.meta?.description, article.description) || head.description || '';
  const image = article.meta?.og_image || article.image;
  const url = head.canonical || article.url;
  const date = isoDate(article.created_at);
  const storeUrl = ctx.settings?.store?.url;
  const org = { '@type': 'Organization', ...(suffix && { name: suffix }), ...(storeUrl && { url: storeUrl }) };
  return {
    ...head,
    title,
    appendStoreTitle: false,
    description,
    openGraph: { ...head.openGraph, type: 'article', title, description, ...(image && { images: image }) },
    twitter: { ...head.twitter, card: 'summary_large_image', title, description, ...(image && { images: image }) },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: clip(plainText(article.name), 110),
      description,
      ...(url && { url, mainEntityOfPage: url }),
      inLanguage: ctx.locale === 'en' ? 'en' : 'ar',
      ...(image && { image }),
      ...(date && { datePublished: date, dateModified: date }),
      author: org,
      publisher: org,
    },
  };
}

// ---------- Store identity ----------

/** The store fields the identity graph reads (loosely typed: they come from the request context). */
export interface StoreLike {
  name?: string;
  url?: string;
  logo?: string;
  description?: string;
  contacts?: { email?: string; phone?: string; mobile?: string; whatsapp?: string } | null;
  social?: Record<string, string | null | undefined> | null;
}

const SOCIAL_BASE: Record<string, string> = {
  instagram: 'https://www.instagram.com/',
  twitter: 'https://x.com/',
  snapchat: 'https://www.snapchat.com/add/',
  tiktok: 'https://www.tiktok.com/@',
  youtube: 'https://www.youtube.com/',
  facebook: 'https://www.facebook.com/',
};

/** A social handle or URL as an absolute https URL, else null. */
export function socialUrl(key: string, value: string | null | undefined): string | null {
  const v = (value ?? '').trim();
  if (!v) return null;
  if (/^https:\/\//i.test(v)) return v;
  if (/^http:\/\//i.test(v)) return v.replace(/^http:/i, 'https:');
  const base = SOCIAL_BASE[key];
  return base ? `${base}${v.replace(/^@/, '')}` : null;
}

/**
 * OnlineStore + WebSite JSON-LD from the store's own data (name, URL, logo, contacts, social),
 * on every page but the blog. Nothing when the store has no name or URL.
 */
export function storeGraph(store: StoreLike | null | undefined): Record<string, unknown> | null {
  const name = plainText(store?.name);
  const url = (store?.url ?? '').trim();
  if (!name || !/^https?:\/\//.test(url)) return null;
  const site = url.endsWith('/') ? url : `${url}/`;
  const phone = store?.contacts?.phone || store?.contacts?.mobile || '';
  const email = store?.contacts?.email || '';
  const sameAs = Object.entries(store?.social ?? {})
    .filter(([key]) => key !== 'whatsapp')
    .map(([key, value]) => socialUrl(key, value))
    .filter((u): u is string => !!u);
  const description = clip(plainText(store?.description), 300);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'OnlineStore',
        '@id': `${site}#organization`,
        name,
        url: site,
        ...(store?.logo && { logo: { '@type': 'ImageObject', url: store.logo }, image: store.logo }),
        ...(description && { description }),
        ...(email && { email }),
        ...(phone && { telephone: phone }),
        ...((phone || email) && {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            ...(phone && { telephone: phone }),
            ...(email && { email }),
            areaServed: 'SA',
            availableLanguage: ['ar', 'en'],
          },
        }),
        ...(sameAs.length > 0 && { sameAs }),
      },
      {
        '@type': 'WebSite',
        '@id': `${site}#website`,
        url: site,
        name,
        publisher: { '@id': `${site}#organization` },
      },
    ],
  };
}

/** Adds the store identity to the root head, except on the blog. */
export function withStoreGraph(
  result: RootHeadResult,
  pathname: string | undefined,
  store?: StoreLike | null
): RootHeadResult {
  const path = (pathname ?? '').replace(/^\/(ar|en)(?=\/|$)/, '');
  if (/^\/blog(\/|$)/.test(decodeURIComponentSafe(path))) return result;
  const graph = storeGraph(store);
  if (!graph) return result;
  const scripts = Array.isArray(result.scripts) ? [...(result.scripts as HeadMeta[])] : [];
  scripts.push({ type: 'application/ld+json', children: JSON.stringify(graph) });
  return { ...result, scripts };
}

function decodeURIComponentSafe(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// ---------- Short titles ----------

/**
 * Salla appends the store's full title and tagline to page titles («Blog - Store | tagline …»),
 * which Google cuts. Here it becomes «Blog | Store».
 */
export function shortTitleHead(head: HeadDescriptor, ctx: HeadCtx): HeadDescriptor {
  if (!head.title) return head;
  const title = seoTitle(head.title, undefined, brandSuffix(ctx));
  return {
    ...head,
    title,
    appendStoreTitle: false,
    openGraph: { ...head.openGraph, title },
    twitter: { ...head.twitter, title },
  };
}

// ---------- 404 ----------

type HeadMeta = Record<string, unknown>;
type RootHeadResult = { meta?: HeadMeta[]; [key: string]: unknown };
type MatchLike = { status?: string; globalNotFound?: boolean };

export function notFoundTitle(locale?: Locale, storeName?: string): string {
  return seoTitle(locale === 'en' ? 'Page not found' : 'الصفحة غير موجودة', undefined, storeName);
}

export function isNotFoundMatch(matches: readonly MatchLike[] | undefined): boolean {
  return !!matches?.some((m) => m?.status === 'notFound' || m?.globalNotFound === true);
}

/** A 404: its own title and `noindex`, without the wrong URL's canonical and og:url. */
export function withNotFoundHead(
  result: RootHeadResult,
  matches: readonly MatchLike[] | undefined,
  locale?: Locale,
  storeName?: string
): RootHeadResult {
  if (!isNotFoundMatch(matches)) return result;
  const title = notFoundTitle(locale, storeName);
  const meta = (result.meta ?? []).filter(
    (m) => !('title' in m) && m.name !== 'robots' && m.name !== 'description' && m.property !== 'og:url' && m.name !== 'twitter:url'
  );
  meta.unshift({ title }, { name: 'robots', content: 'noindex, follow' });
  const links = Array.isArray(result.links)
    ? (result.links as HeadMeta[]).filter((l) => l.rel !== 'canonical' && l.rel !== 'alternate')
    : result.links;
  return { ...result, meta: meta.map((m) => (m.property === 'og:title' || m.name === 'twitter:title' ? { ...m, content: title } : m)), links };
}
