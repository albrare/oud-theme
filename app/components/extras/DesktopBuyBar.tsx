import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useEffect, useState } from 'react';

type Loose = {
  name?: string;
  price?: unknown;
  sale_price?: unknown;
  is_on_sale?: boolean;
  is_out_of_stock?: boolean;
  status?: string;
  image?: { url?: string } | string | null;
  thumbnail?: string;
  add_to_cart_label?: string;
};

/** The add-to-cart form on the page (`AddToCartForm`), scoped to this product's block. */
const productForm = (productId: Product['id']) =>
  document.querySelector<HTMLFormElement>(`#product-${productId} form.product-form`);

/**
 * desktop buy bar. Slides up from the bottom once the shopper has scrolled past
 * the add-to-cart form, so the product can be bought from anywhere on the page.
 * Its button submits that same form: quantity, options and their validation (which scrolls
 * back to a missing option) all stay in one place. Phones have their own sticky bar.
 */
export function DesktopBuyBar({ product }: { product: Product }) {
  const { locale, t } = useTranslation();
  const { format } = useMoney();
  const [visible, setVisible] = useState(false);
  const p = product as unknown as Loose;
  const soldOut = p.is_out_of_stock && p.status !== 'out-and-notify';

  useEffect(() => {
    const form = productForm(product.id);
    if (!form || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      // Shown only once the form has gone off the top of the screen, not before it is reached.
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, [product.id]);

  if (soldOut) return null;

  const en = locale === 'en';
  const image = (typeof p.image === 'string' ? p.image : p.image?.url) || p.thumbnail || '';
  const amount = p.is_on_sale && p.sale_price ? p.sale_price : p.price;
  const label = p.add_to_cart_label || t('blocks.theme.add_to_cart', 'Add to cart');

  return (
    <div
      className={`x-buybar${visible ? ' is-visible' : ''}`}
      role="region"
      aria-label={t('blocks.theme.buy_this_product', 'Buy this product')}
      aria-hidden={!visible}
      inert={!visible}
    >
      {image && <img className="x-buybar__img" src={image} alt="" width={56} height={56} loading="lazy" />}
      <div className="x-buybar__info">
        <p className="x-buybar__name">{p.name}</p>
        {amount != null && (
          <b className="x-buybar__price">{format(amount as Parameters<typeof format>[0])}</b>
        )}
      </div>
      <button type="button" className="x-buybar__btn" onClick={() => productForm(product.id)?.requestSubmit()}>
        {label}
      </button>
    </div>
  );
}
