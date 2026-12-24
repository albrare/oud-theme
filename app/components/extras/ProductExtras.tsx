/**
 * Under the product's add-to-cart form (slot `product:single.description.end`): the expected
 * delivery window, a low-stock note, a trust box and the «order at wholesale price» request.
 * Every line comes from a merchant setting (`twilight.json` → store tools); all of it renders
 * on the server, except opening WhatsApp on submit.
 */
import { useState, type FormEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { storeTools, track, whatsappLink } from '../../lib/storeTools';

export interface ExtrasProductLike {
  id?: number | string;
  name?: string;
  url?: string;
  quantity?: number | null;
  is_out_of_stock?: boolean;
  is_available?: boolean;
  is_hidden_quantity?: boolean;
}

/** Fills `{name}` placeholders in a translated string. */
function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

export function ProductExtras({ product }: { product: ExtrasProductLike }) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const s = storeTools(theme?.settings as Record<string, unknown> | undefined);
  const name = product.name ?? '';
  const available = product.is_available !== false && product.is_out_of_stock !== true;
  const qty = typeof product.quantity === 'number' ? product.quantity : null;
  const showLow =
    s.lowStock > 0 && available && qty !== null && qty > 0 && qty <= s.lowStock && !product.is_hidden_quantity;
  const showWholesale = s.wholesaleEnabled && !!s.wholesaleWhatsapp;
  const showTrust = s.trustBox;

  if (!(available && s.deliveryEnabled) && !showLow && !showTrust && !showWholesale) return null;

  return (
    <div className="x-pd">
      {available && s.deliveryEnabled && (
        <p className="x-eta">
          <i className="sicon-shipping-fast" aria-hidden="true" />
          <span>
            {fill(t('blocks.theme.delivery_eta', 'Expected delivery: within {min}–{max} business days'), {
              min: s.deliveryMin,
              max: s.deliveryMax,
            })}
          </span>
        </p>
      )}
      {showLow && (
        <p className="x-low">
          {fill(t('blocks.theme.low_stock', 'Only {qty} left in stock'), { qty: qty ?? 0 })}
        </p>
      )}

      {showTrust && (
        <ul className="x-trust">
          <li className="x-trust__item">
            <i className="x-trust__i sicon-shipping" aria-hidden="true" />
            <div>
              <b>{t('blocks.theme.trust_delivery', 'Fast, tracked delivery')}</b>
              {s.shippingPolicyUrl && (
                <small>
                  <a href={s.shippingPolicyUrl}>{t('blocks.theme.delivery_policy', 'Delivery policy')}</a>
                </small>
              )}
            </div>
          </li>
          <li className="x-trust__item">
            <i className="x-trust__i sicon-refresh" aria-hidden="true" />
            <div>
              <b>{t('blocks.theme.trust_returns', 'Easy exchange and returns')}</b>
              {s.returnPolicyUrl && (
                <small>
                  <a href={s.returnPolicyUrl}>{t('blocks.theme.returns_policy', 'Returns policy')}</a>
                </small>
              )}
            </div>
          </li>
          {s.trustNoteTitle && (
            <li className="x-trust__item">
              <i className="x-trust__i sicon-award-ribbon" aria-hidden="true" />
              <div>
                <b>{s.trustNoteTitle}</b>
                {s.trustNoteText && <small>{s.trustNoteText}</small>}
              </div>
            </li>
          )}
          {s.whatsapp && (
            <li className="x-trust__item">
              <i className="x-trust__i sicon-whatsapp" aria-hidden="true" />
              <div>
                <b>{t('blocks.theme.trust_question', 'Have a question?')}</b>
                <small>
                  <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer">
                    {t('blocks.theme.whatsapp_chat', 'Chat with us on WhatsApp')}
                  </a>
                </small>
              </div>
            </li>
          )}
        </ul>
      )}

      {showWholesale && (
        <Wholesale
          name={name}
          productUrl={product.url}
          phone={s.wholesaleWhatsapp}
          termsUrl={s.wholesaleUrl}
          min={s.wholesaleMinQty}
        />
      )}
    </div>
  );
}

function Wholesale({
  name,
  productUrl,
  phone,
  termsUrl,
  min,
}: {
  name: string;
  productUrl?: string;
  phone: string;
  termsUrl: string;
  min: number;
}) {
  const { t } = useTranslation();
  const [qty, setQty] = useState(String(min));
  const [city, setCity] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const url = productUrl || (typeof window !== 'undefined' ? window.location.href.split('?')[0] : '');
    const lines = [
      t('blocks.theme.wholesale_greeting', 'Hello, I would like a wholesale quote'),
      `${t('blocks.theme.wholesale_product', 'Product')}: ${name}`,
      url,
      `${t('blocks.theme.wholesale_qty', 'Required quantity')}: ${qty}`,
      city.trim() ? `${t('blocks.theme.wholesale_city', 'Your city')}: ${city.trim()}` : '',
    ].filter(Boolean);
    track('wholesale_request');
    window.open(whatsappLink(phone, lines.join('\n')), '_blank', 'noopener');
  };

  return (
    <details className="x-ws">
      <summary>{t('blocks.theme.wholesale_cta', 'Need a quantity? Ask for a wholesale price')}</summary>
      <form className="x-ws__form" onSubmit={submit}>
        <label>
          {t('blocks.theme.wholesale_qty', 'Required quantity')}
          <input
            type="number"
            inputMode="numeric"
            min={min}
            required
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </label>
        <label>
          {t('blocks.theme.wholesale_city', 'Your city')}
          <input
            type="text"
            autoComplete="address-level2"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </label>
        <button type="submit" className="x-btn">
          {t('blocks.theme.wholesale_send', 'Request a quote on WhatsApp')}
        </button>
        {termsUrl && (
          <a className="x-ws__terms" href={termsUrl}>
            {t('blocks.theme.wholesale_terms', 'Wholesale terms')}
          </a>
        )}
      </form>
    </details>
  );
}
