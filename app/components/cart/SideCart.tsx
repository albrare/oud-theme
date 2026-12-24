/**
 * السلة الجانبية: نظرة سريعة على السلة بدون ما يترك العميل الصفحة.
 * تعديل الكمية والحذف عبر `salla.cart` نفسه، والإجمالي من سلة.
 * «إتمام الطلب» يودّي لصفحة السلة الأصلية: الكوبون والدفع والتقسيط وأحداث التتبع
 * (begin_checkout) كلها تبقى هناك، فما يتكرر أي حدث تحويل.
 * يتحمّل هذا الملف فقط أول ما ينفتح (SideCartHost).
 */
import { useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Drawer } from '@salla.sa/twilight-theme-engine/drawer';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { cart } from '@salla.sa/twilight-theme-engine/api/cart';
import type { Money, CartItem } from '@salla.sa/twilight-theme-engine/types';

function amount(v: number | Money | string | undefined): number | undefined {
  if (v === undefined || v === null) return undefined;
  if (typeof v === 'object') return v.amount;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export function SideCart({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { locale, t } = useTranslation();
  const en = locale === 'en';
  const { format } = useMoney();
  const queryClient = useQueryClient();

  const idQuery = useQuery({ ...cart.queries.currentId(), enabled: isOpen });
  const cartId = idQuery.data;
  const cartQuery = useQuery({ ...cart.queries.detail(cartId!), enabled: isOpen && cartId != null });
  const data = cartQuery.data;

  const refetch = useCallback(() => {
    if (cartId != null) queryClient.invalidateQueries({ queryKey: cart.queries.detail(cartId).queryKey });
  }, [cartId, queryClient]);

  useEffect(() => {
    window.salla?.event?.on?.('cart::updated', refetch);
    return () => {
      window.salla?.event?.off?.('cart::updated', refetch);
    };
  }, [refetch]);

  const setQuantity = async (item: CartItem, quantity: number) => {
    try {
      if (quantity < 1) await window.salla?.cart.deleteItem(item.id);
      else await window.salla?.cart.updateItem({ id: item.id, quantity });
    } finally {
      refetch();
    }
  };

  const items = data?.items ?? [];
  const loading = isOpen && (idQuery.isLoading || (cartId != null && cartQuery.isLoading));
  const empty = !loading && (idQuery.isSuccess && (cartId == null || (cartQuery.isSuccess && items.length === 0)));
  const failed = idQuery.isError || cartQuery.isError;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} size="lg" className="x-side-cart">
      <div className="x-side-cart__inner" role="dialog" aria-modal="true" aria-label={t('blocks.theme.cart', 'Cart')}>
        <div className="x-side-cart__head">
          <h2 className="x-side-cart__title">
            {t('blocks.theme.your_cart', 'Your cart')}
            {items.length > 0 && <span className="x-side-cart__count"> ({items.length})</span>}
          </h2>
          <button type="button" className="x-side-cart__close" onClick={onClose} aria-label={t('blocks.theme.close', 'Close')}>
            <i className="sicon-cancel" aria-hidden="true" />
          </button>
        </div>

        <div className="x-side-cart__body">
          {loading && <p className="x-side-cart__note">{t('blocks.theme.loading', 'Loading…')}</p>}
          {failed && !loading && (
            <p className="x-side-cart__note">
              {t('blocks.theme.the_cart_could_not_be_loaded', 'The cart could not be loaded.')}{' '}
              <Link to="/cart" onClick={onClose}>{t('blocks.theme.open_the_cart_page', 'Open the cart page')}</Link>
            </p>
          )}
          {empty && !failed && <p className="x-side-cart__note">{t('blocks.theme.your_cart_is_empty', 'Your cart is empty.')}</p>}

          {!loading && !failed && items.length > 0 && (
            <ul className="x-side-cart__items">
              {items.map((item) => {
                const lineTotal = amount(item.total_special_price) ?? amount(item.total);
                return (
                  <li key={item.id} className="x-side-cart__item">
                    <Link to={item.url} onClick={onClose} className="x-side-cart__thumb">
                      <Image src={item.product_image} alt={item.product_name} width={64} height={64} />
                    </Link>
                    <div className="x-side-cart__info">
                      <Link to={item.url} onClick={onClose} className="x-side-cart__name">
                        {item.product_name}
                      </Link>
                      {lineTotal !== undefined && <div className="x-side-cart__price">{format(lineTotal)}</div>}
                      {!item.is_hidden_quantity && (
                        <div className="x-side-cart__qty" role="group" aria-label={t('blocks.theme.quantity', 'Quantity')}>
                          <button type="button" onClick={() => setQuantity(item, item.quantity - 1)} aria-label={t('blocks.theme.decrease', 'Decrease')}>−</button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item, item.quantity + 1)}
                            disabled={item.max_quantity != null && item.quantity >= item.max_quantity}
                            aria-label={t('blocks.theme.increase', 'Increase')}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="x-side-cart__remove"
                      onClick={() => setQuantity(item, 0)}
                      aria-label={`${t('blocks.theme.remove', 'Remove')} ${item.product_name}`}
                    >
                      <i className="sicon-trash" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {!loading && !failed && items.length > 0 && data && (
          <div className="x-side-cart__foot">
            <div className="x-side-cart__total">
              <span>{t('blocks.theme.total', 'Total')}</span>
              <strong>{format(amount(data.total) ?? 0)}</strong>
            </div>
            <p className="x-side-cart__hint">
              {t('blocks.theme.shipping_and_coupons_are_added_on_the_ca', 'Shipping and coupons are added on the cart page.')}
            </p>
            <Link to="/cart" onClick={onClose} className="btn btn--primary x-side-cart__checkout">
              {t('blocks.theme.checkout', 'Checkout')}
            </Link>
            <button type="button" className="x-side-cart__continue" onClick={onClose}>
              {t('blocks.theme.continue_shopping', 'Continue shopping')}
            </button>
          </div>
        )}
      </div>
    </Drawer>
  );
}
