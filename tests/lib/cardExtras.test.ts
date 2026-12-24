import { describe, it, expect } from 'vitest';
import { discountPercent, withCardExtras } from '../../app/lib/cardExtras';

const base = { price: 80, sale_price: 80, regular_price: 100, is_on_sale: true };

describe('discountPercent', () => {
  it('works out the real discount from the prices', () => {
    expect(discountPercent(base)).toBe(20);
  });
  it('is null when the product is not on sale or the prices do not show a discount', () => {
    expect(discountPercent({ ...base, is_on_sale: false })).toBeNull();
    expect(discountPercent({ ...base, sale_price: 100 })).toBeNull();
    expect(discountPercent({ ...base, regular_price: 0 })).toBeNull();
  });
});

describe('withCardExtras', () => {
  it('shows the brand under the name and a discount badge', () => {
    const p = withCardExtras({ ...base, brand: { name: 'القاضي' } }, 'خصم {pct}%');
    expect(p.subtitle).toBe('القاضي');
    expect(p.promotion_title).toBe('خصم 20%');
  });
  it('uses the English template by default', () => {
    expect(withCardExtras(base).promotion_title).toBe('20% off');
  });
  it('keeps the merchant subtitle and promotion title', () => {
    const p = withCardExtras({ ...base, brand: { name: 'X' }, subtitle: 'وصف', promotion_title: 'عرض' });
    expect(p.subtitle).toBe('وصف');
    expect(p.promotion_title).toBe('عرض');
  });
  it('adds no badge to a preorder product, and leaves a plain product untouched', () => {
    expect(withCardExtras({ ...base, preorder: { label: 'x' } }).promotion_title).toBeUndefined();
    const plain = { ...base, is_on_sale: false };
    expect(withCardExtras(plain)).toBe(plain);
  });
});
