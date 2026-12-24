import { describe, it, expect } from 'vitest';
import type { HeadDescriptor } from '@salla.sa/twilight-theme-engine/utils/head';
import {
  seoTitle,
  seoDescription,
  plainText,
  clip,
  listingHead,
  productHead,
  pageHead,
  withNotFoundHead,
  faqJsonLd,
  faqFromHtml,
  shortProductName,
  systemPageSeo,
  fixedHead,
  noindexHead,
  blogHead,
  withStoreGraph,
  brandSuffix,
  type ThemeListData,
} from '../../app/lib/seo';
import { loadListingSeo } from '../../app/lib/categorySeo';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ctx = { locale: 'ar', settings: { store: { url: 'https://example.com', name: 'متجر الريحان | كل ما تحتاجه' } } };
const ctxWithTheme = {
  ...ctx,
  settings: { ...ctx.settings, theme: { settings: { return_days: 7, delivery_min_days: 1, delivery_max_days: 10 } } },
};

const product = (over: Record<string, unknown> = {}) =>
  ({
    id: 1,
    name: 'خيمة 4×4',
    url: 'https://example.com/ar/tent/p1',
    price: 450,
    currency: 'SAR',
    image: { url: 'https://cdn/tent.webp' },
    is_available: true,
    is_out_of_stock: false,
    ...over,
  }) as never;

const engineHead = (over: Partial<HeadDescriptor> = {}): HeadDescriptor => ({
  title: 'X | متجر الريحان للهدايا - عنوان طويل',
  appendStoreTitle: false,
  description: 'Browse X',
  canonical: 'https://example.com/ar/tents/c672549005',
  openGraph: { type: 'website', url: 'https://example.com/ar/tents/c672549005' },
  twitter: { card: 'summary_large_image' },
  alternateLanguages: [{ hreflang: 'ar', href: 'a' }],
  ...over,
});

describe('seoTitle', () => {
  it('keeps the SEO title and adds the short suffix', () => {
    expect(seoTitle('خيام ومظلات للبر', 'خيام', 'متجر الريحان')).toBe('خيام ومظلات للبر | متجر الريحان');
  });
  it('does not add the suffix when the store name is already there', () => {
    expect(seoTitle('خيام | متجر الريحان', 'خيام', 'متجر الريحان')).toBe('خيام | متجر الريحان');
  });
  it('falls back to the page name, and adds nothing without a store name', () => {
    expect(seoTitle('', 'عدة الشواء', 'متجر الريحان')).toBe('عدة الشواء | متجر الريحان');
    expect(seoTitle(undefined, 'BBQ', '')).toBe('BBQ');
  });
  it('cuts the store tagline from the suffix', () => {
    expect(brandSuffix(ctx)).toBe('متجر الريحان');
  });
});

describe('seoDescription', () => {
  it('uses the written SEO description', () => {
    expect(seoDescription('وصف مكتوب', '<p>نص الصفحة</p>')).toBe('وصف مكتوب');
  });
  it('falls back to the first 155 chars of the page text, on a word boundary', () => {
    const text = `<p>${'كلمة '.repeat(60)}</p>`;
    const d = seoDescription('', text);
    expect(d.length).toBeLessThanOrEqual(155);
    expect(d.endsWith('كلمة')).toBe(true);
  });
  it('strips tags and entities', () => {
    expect(plainText('<p>أ&nbsp;<b>ب</b></p><script>x</script>')).toBe('أ ب');
    expect(clip('abc', 155)).toBe('abc');
  });
});

describe('listingHead (category)', () => {
  const data = (seoExtra: ThemeListData['seoExtra'] = null) =>
    ({
      page: { title: 'خيام ومظلات', slug: 'product.index' },
      source: { type: 'categories', value: '672549005', entity: { id: 'vyozWB', name: 'خيام ومظلات', url: 'u', image: 'https://cdn/cat.webp' } },
      query: { sort: 'ourSuggest' },
      products: [product({ id: 2, name: 'خيمة نافدة', is_out_of_stock: true, is_available: false }), product()],
      pagination: { next: null },
      seoExtra,
    }) as unknown as ThemeListData;

  it('uses the theme SEO texts, keeps canonical and hreflang, and matches OG', () => {
    const head = listingHead(engineHead(), ctx, data({ title: 'خيام للبر والكشتات', description: 'وصف خاص بالتصنيف', faq: [{ q: 'س؟', a: 'ج' }] }));
    expect(head.title).toBe('خيام للبر والكشتات | متجر الريحان');
    expect(head.appendStoreTitle).toBe(false);
    expect(head.description).toBe('وصف خاص بالتصنيف');
    expect(head.canonical).toBe('https://example.com/ar/tents/c672549005');
    expect(head.alternateLanguages).toHaveLength(1);
    expect(head.openGraph).toMatchObject({ title: head.title, description: head.description, url: head.canonical, images: 'https://cdn/cat.webp' });
    expect(head.twitter).toMatchObject({ card: 'summary_large_image', title: head.title, description: head.description });
  });

  it('emits CollectionPage + ItemList (available first) + FAQPage', () => {
    const head = listingHead(engineHead(), ctx, data({ faq: [{ q: 'س؟', a: 'ج' }] }));
    const [collection, faq] = head.jsonLd as Record<string, any>[];
    expect(collection['@type']).toBe('CollectionPage');
    expect(collection.url).toBe('https://example.com/ar/tents/c672549005');
    const items = collection.mainEntity.itemListElement;
    expect(items[0].item.name).toBe('خيمة 4×4');
    expect(items[0].item.offers).toMatchObject({ price: 450, priceCurrency: 'SAR', availability: 'https://schema.org/InStock' });
    expect(items[1].item.offers.availability).toBe('https://schema.org/OutOfStock');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity[0]).toMatchObject({ name: 'س؟', acceptedAnswer: { text: 'ج' } });
  });

  it('never uses the store description; falls back to a page-specific one', () => {
    const head = listingHead(engineHead(), ctx, data());
    expect(head.title).toBe('خيام ومظلات | متجر الريحان');
    expect(head.description).toContain('خيام ومظلات');
    expect(head.description).toContain('متجر الريحان');
    expect(Array.isArray(head.jsonLd)).toBe(false);
  });
});

describe('listingHead (brand)', () => {
  it('uses the brand SEO data from Salla with the short suffix', () => {
    const data = {
      page: { title: 'السنيدي', slug: 'brands' },
      source: { type: 'brands', value: '5', entity: { name: 'السنيدي', description: 'وصف الماركة', logo: 'https://cdn/logo.png', metadata: { title: 'منتجات السنيدي', description: 'وصف سيو الماركة' } } },
      query: { sort: 'ourSuggest' },
      products: [],
      pagination: { next: null },
    } as unknown as ThemeListData;
    const head = listingHead(engineHead({ canonical: undefined, openGraph: { type: 'website' } }), ctx, data);
    expect(head.title).toBe('منتجات السنيدي | متجر الريحان');
    expect(head.title.length).toBeLessThan(60);
    expect(head.description).toBe('وصف سيو الماركة');
    expect(head.openGraph?.images).toBe('https://cdn/logo.png');
  });
});

describe('productHead', () => {
  it('short suffix, 155-char description and the real Offer price', () => {
    const head = productHead(
      { title: 'خيمة | متجر', appendStoreTitle: false, description: 'd', jsonLd: { '@type': 'Product', offers: { '@type': 'Offer', price: 0 } } },
      ctx,
      { product: product({ sale_price: 0, description: `<p>${'نص '.repeat(80)}</p>` }) }
    );
    expect(head.title).toBe('خيمة 4×4 | متجر الريحان');
    expect(head.description.length).toBeLessThanOrEqual(155);
    expect((head.jsonLd as any).offers.price).toBe(450);
  });

  it('adds the merchant delivery window, with no shipping rate', () => {
    const head = productHead(
      { title: 'خيمة', description: 'd', jsonLd: { '@type': 'Product', offers: { '@type': 'Offer', price: 0 } } },
      ctxWithTheme as never,
      { product: product({}) }
    );
    const shipping = (head.jsonLd as any).offers.shippingDetails;
    expect(shipping.shippingDestination.addressCountry).toBe('SA');
    expect(shipping.deliveryTime.transitTime).toMatchObject({ minValue: 1, maxValue: 10, unitCode: 'DAY' });
    expect(shipping.shippingRate).toBeUndefined();
  });

  it('claims no return policy or delivery time without the theme settings', () => {
    const head = productHead({ title: 'x', jsonLd: { '@type': 'Product', offers: {} } }, ctx, { product: product({}) });
    expect((head.jsonLd as any).offers.hasMerchantReturnPolicy).toBeUndefined();
    expect((head.jsonLd as any).offers.shippingDetails).toBeUndefined();
  });
});

describe('shortTitleHead', () => {
  it('replaces the full store name and tagline with the short suffix', async () => {
    const { shortTitleHead } = await import('../../app/lib/seo');
    const head = shortTitleHead({ title: 'المدونة', openGraph: {}, twitter: {} } as any, ctx);
    expect(head.title).toBe('المدونة | متجر الريحان');
    expect(head.appendStoreTitle).toBe(false);
    expect((head.openGraph as any).title).toBe('المدونة | متجر الريحان');
    expect(shortTitleHead({ title: 'Blog' } as any, { locale: 'en' }).title).toBe('Blog');
  });
});

describe('pageHead', () => {
  it('uses the page SEO title with the short suffix', () => {
    const head = pageHead({ title: 'x' }, ctx, { page: { title: 'سياسة الاسترجاع', metadata: { title: '', description: '' }, content: '<p>نص</p>' } });
    expect(head.title).toBe('سياسة الاسترجاع | متجر الريحان');
    expect(head.description).toBe('نص');
  });
});

describe('404 head', () => {
  const root = {
    meta: [
      { title: 'متجر الريحان' },
      { name: 'description', content: 'وصف المتجر' },
      { property: 'og:title', content: 'متجر الريحان' },
      { property: 'og:url', content: 'https://example.com/ar/x' },
    ],
    links: [{ rel: 'canonical', href: 'https://example.com/ar/x' }, { rel: 'icon', href: 'i' }],
  };
  it('sets the 404 title and noindex and drops the canonical', () => {
    const r = withNotFoundHead(root, [{ status: 'success' }, { status: 'notFound' }], 'ar', 'متجر الريحان');
    expect(r.meta).toContainEqual({ title: 'الصفحة غير موجودة | متجر الريحان' });
    expect(r.meta).toContainEqual({ name: 'robots', content: 'noindex, follow' });
    expect(r.meta?.some((m) => m.name === 'description')).toBe(false);
    expect((r.links as any[]).map((l) => l.rel)).toEqual(['icon']);
  });
  it('leaves normal pages alone', () => {
    expect(withNotFoundHead(root, [{ status: 'success' }], 'ar')).toBe(root);
  });
});

describe('product SEO fields', () => {
  it("uses the product's own SEO title and description, without a second store name", () => {
    const head = productHead({ title: 'x', description: 'd' }, ctx, {
      product: product({
        name: 'لوح تقطيع مدور 30*350*350 WHITE',
        description: '<p>موديل 0240</p><p>يقدّم</p>',
        metadata: { title: 'لوح تقطيع مدور أبيض 35 سم | متجر الريحان', description: 'وصف <b>السيو</b>' },
      } as any),
    });
    expect(head.title).toBe('لوح تقطيع مدور أبيض 35 سم | متجر الريحان');
    expect(head.description).toBe('وصف السيو');
    expect(head.openGraph?.description).toBe('وصف السيو');
  });

  it('falls back to the name and a spaced description when the SEO fields are empty', () => {
    const head = productHead({ title: 'x' }, ctx, {
      product: product({ name: 'لوح تقطيع', description: '<p>موديل 0240</p><p>يقدّم</p>', metadata: null } as any),
    });
    expect(head.title).toBe('لوح تقطيع | متجر الريحان');
    expect(head.description).toBe('موديل 0240 يقدّم');
  });
});

describe('ported store code', () => {
  it('product: long names get a short title, and Offer gets condition + return policy', () => {
    const long = 'خيمة المبيت الشتوية صغير كاكي مقاس 2.5×1.5×1.1 متر مع شنطة حمل وأوتاد إضافية للرحلات';
    const head = productHead({ title: 'x', jsonLd: { '@type': 'Product', offers: {} } }, ctxWithTheme as never, { product: product({ name: long }) });
    expect(head.title.length).toBeLessThanOrEqual(70);
    expect(head.title.endsWith(' | متجر الريحان')).toBe(true);
    expect(shortProductName(long).length).toBeLessThanOrEqual(50);
    const ld = head.jsonLd as any;
    expect(ld.itemCondition).toBe('https://schema.org/NewCondition');
    expect(ld.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(7);
  });

  it('about page: FAQPage from <h3>question؟</h3> + answer', () => {
    const html = '<h3>متى تأسس المتجر؟</h3><p>متجرنا يخدم عملاءه منذ سنوات طويلة.</p><h3>عنوان عادي</h3><p>نص طويل بما يكفي هنا</p>';
    expect(faqFromHtml(html)).toEqual([{ q: 'متى تأسس المتجر؟', a: 'متجرنا يخدم عملاءه منذ سنوات طويلة.' }]);
    const head = pageHead({}, ctx, { page: { title: 'من نحن', content: html } });
    expect((head.jsonLd as any)['@type']).toBe('FAQPage');
  });

  it('system pages: none in the core; fixed heads and noindex', () => {
    expect(systemPageSeo('sales', 'ar')).toBeNull();
    expect(fixedHead({ title: 'x' }, null).title).toBe('x');
    expect(fixedHead({ title: 'x' }, { title: 'آراء العملاء' }).title).toBe('آراء العملاء');
    expect(noindexHead({}).robots).toBe('noindex, follow');
  });

  it('blog: own title/description, article OG and BlogPosting', () => {
    const head = blogHead({ canonical: 'https://example.com/ar/blog/x/a-1' }, ctx, {
      article: { name: 'أفضل خيمة شتوية للكشتة', description: '<p>دليل اختيار الخيمة الشتوية.</p>', image: 'https://cdn/a.jpg', created_at: '2026-11-20 10:00:00' },
    });
    expect(head.title).toBe('أفضل خيمة شتوية للكشتة | متجر الريحان');
    expect(head.description).toBe('دليل اختيار الخيمة الشتوية.');
    expect(head.openGraph?.type).toBe('article');
    expect(head.jsonLd).toMatchObject({ '@type': 'BlogPosting', datePublished: '2026-11-20', url: 'https://example.com/ar/blog/x/a-1' });
  });

  it('store graph on every page but the blog', () => {
    const store = { name: 'متجر الريحان', url: 'https://example.com', social: { instagram: 'rayhan', whatsapp: '9665' } };
    const withGraph = withStoreGraph({ scripts: [] }, '/ar/x/c1', store);
    const text = JSON.stringify(withGraph.scripts);
    expect(text).toContain('OnlineStore');
    expect(text).toContain('https://www.instagram.com/rayhan');
    expect(text).not.toContain('9665');
    expect(withStoreGraph({ scripts: [] }, '/ar/blog/x/a-1', store).scripts).toEqual([]);
    expect(withStoreGraph({ scripts: [] }, '/ar/x/c1').scripts).toEqual([]);
  });
});

describe('listing SEO data', () => {
  it('loads the page file by kind and id, in the page language', async () => {
    const files = { '../data/seo/c-1.json': async () => ({ ar: { title: 'أ' }, en: { title: 'A' } }) };
    expect((await loadListingSeo('c', '1', 'ar', files))?.title).toBe('أ');
    expect((await loadListingSeo('c', 1, 'en', files))?.title).toBe('A');
    expect(await loadListingSeo('c', '2', 'ar', files)).toBeNull();
    expect(await loadListingSeo('b', '1', 'ar', files)).toBeNull();
    expect(await loadListingSeo('c', '../x', 'ar', files)).toBeNull();
  });

  it('every data file is valid and follows the content rules', () => {
    const dir = join(process.cwd(), 'app/data/seo/');
    const names = readdirSync(dir).filter((n) => n.endsWith('.json'));
    for (const name of names) {
      expect(name).toMatch(/^[cbt]-\d+\.json$/);
      const text = readFileSync(dir + name, 'utf8');
      const file = JSON.parse(text);
      expect(file.ar ?? file.en).toBeTruthy();
      if (file.ar?.description) expect(file.ar.description.length, name).toBeLessThanOrEqual(170);
    }
  });
  it('drops empty FAQ items', () => {
    expect(faqJsonLd([{ q: '', a: 'x' }])).toBeNull();
  });
});

describe('seoDescription leading label', () => {
  it('drops a leading «📝 الوصف» heading from the page text', async () => {
    const { seoDescription } = await import('../../app/lib/seo');
    expect(seoDescription(undefined, '<h3>📝 الوصف</h3><p>كرسي رحلات قابل للطي</p>')).toBe('كرسي رحلات قابل للطي');
    expect(seoDescription(undefined, '<p>الوصفة الأصلية للقهوة</p>')).toBe('الوصفة الأصلية للقهوة');
  });
});
