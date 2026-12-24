import type { Product } from '@salla.sa/twilight-theme-engine/types';

type CardProduct = Pick<Product, 'price' | 'sale_price' | 'regular_price' | 'is_on_sale'> & {
  subtitle?: string;
  promotion_title?: string;
  brand?: { name?: string } | null;
  preorder?: unknown;
};

/** The real discount, rounded, or null when there is none. Salla does not send `discount_percentage`. */
export function discountPercent(p: CardProduct): number | null {
  if (!p.is_on_sale) return null;
  const regular = Number(p.regular_price);
  const now = Number(p.sale_price || p.price);
  if (!(regular > 0) || !(now > 0) || now >= regular) return null;
  const pct = Math.round(((regular - now) / regular) * 100);
  return pct >= 1 && pct < 100 ? pct : null;
}

/**
 * Adds to the product card, on the server and with no movement after load:
 * - the brand name under the product name (the `subtitle` slot) when it has no short description;
 * - a «X% off» badge from the real prices (the `promotion_title` slot) when it has no written
 *   offer and is not a pre-order. `offLabel` is the translated template, with `{pct}`.
 * Changes nothing when the fields are missing.
 */
export function withCardExtras<T extends CardProduct>(product: T, offLabel = '{pct}% off'): T {
  let out = product;
  const brand = product.brand?.name?.trim();
  if (brand && !product.subtitle?.trim()) out = { ...out, subtitle: brand };
  const pct = discountPercent(product);
  if (pct && !product.promotion_title?.trim() && !product.preorder) {
    out = { ...out, promotion_title: offLabel.replace('{pct}', String(pct)) };
  }
  return out;
}
