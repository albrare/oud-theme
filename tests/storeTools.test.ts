import { describe, it, expect } from 'vitest';
import {
  availableFirst,
  bannerAlt,
  rankSearch,
  storeTools,
  whatsappLink,
  wholesaleMenuItem,
  withMenuItem,
} from '../app/lib/storeTools';

describe('smart search ranking', () => {
  const items = [{ name: 'غطاء طاولة' }, { name: 'كرسي خشب' }, { name: 'طاولة قهوة خشب' }, { name: 'طاوله كبيرة' }];
  it('puts names matching all words first, then the first word', () => {
    expect(rankSearch(items, 'طاولة خشب')[0].name).toBe('طاولة قهوة خشب');
    expect(rankSearch(items, 'الطاولة').slice(0, 3).map((p) => p.name)).toContain('طاوله كبيرة');
  });
  it('keeps every item (non-matching last, in Salla order)', () => {
    const out = rankSearch(items, 'طاولة');
    expect(out).toHaveLength(4);
    expect(out.at(-1)?.name).toBe('كرسي خشب');
    expect(rankSearch(items, '  ')).toBe(items);
  });
});

describe('wholesale menu link', () => {
  const menu = [
    { id: 1, title: 'الرئيسية', url: '/' },
    { id: 'blog', title: 'المدونة', url: '/blog' },
    { id: 3, title: 'تواصل', url: '/contact' },
  ];
  const on = { wholesale_enabled: true, wholesale_url: '/wholesale/page-1' };
  it('goes right after the blog, once', () => {
    const item = wholesaleMenuItem(on, 'الجملة');
    expect(item?.url).toBe('/wholesale/page-1');
    const out = withMenuItem(menu, item);
    expect(out.map((i) => i.id)).toEqual([1, 'blog', 'theme-wholesale', 3]);
    expect(withMenuItem(out, item)).toBe(out);
  });
  it('goes last when there is no blog, and hides when off or without a page', () => {
    expect(withMenuItem([menu[0]], wholesaleMenuItem(on, 'Wholesale')).at(-1)?.title).toBe('Wholesale');
    expect(wholesaleMenuItem({}, 'x')).toBeNull();
    expect(wholesaleMenuItem({ wholesale_enabled: true }, 'x')).toBeNull();
    expect(wholesaleMenuItem({ ...on, wholesale_in_menu: false }, 'x')).toBeNull();
  });
});

describe('store tools settings', () => {
  it('has neutral defaults: no store number, nothing store-specific', () => {
    const s = storeTools({});
    expect(s.whatsapp).toBe('');
    expect(s.wholesaleEnabled).toBe(false);
    expect(s.deliveryMin).toBe(1);
    expect(s.deliveryMax).toBe(7);
    expect(s.imageSearchApi).toBe('');
    expect(s.llmsTxtUrl).toBe('');
  });
  it('reads the merchant settings', () => {
    const s = storeTools({
      whatsapp_number: '+966 5x 123',
      delivery_min_days: 2,
      delivery_max_days: 1,
      llms_txt_url: 'http://insecure.example/llms.txt',
      badge_image: { url: 'https://cdn/x.png' },
    });
    expect(s.whatsapp).toBe('9665123');
    expect(s.wholesaleWhatsapp).toBe('9665123');
    expect(s.deliveryMax).toBe(2);
    expect(s.llmsTxtUrl).toBe('');
    expect(s.badgeImage).toBe('https://cdn/x.png');
  });
  it('builds WhatsApp links', () => {
    expect(whatsappLink('+966 50', 'مرحبا')).toBe('https://wa.me/96650?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7');
  });
  it('sorts available first, stable', () => {
    const r = availableFirst([{ id: 1, is_out_of_stock: true }, { id: 2 }, { id: 3, is_available: false }, { id: 4 }]);
    expect(r.map((p) => p.id)).toEqual([2, 4, 1, 3]);
  });
  it('banner alt: title, else the store name', () => {
    expect(bannerAlt('<b>عرض</b>', 'متجر')).toBe('عرض');
    expect(bannerAlt('', 'متجر')).toBe('متجر');
  });
});
