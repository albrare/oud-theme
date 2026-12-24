/**
 * المعاينة السريعة: صور المنتج وسعره ونبذة عنه وزر الإضافة للسلة، بدون ترك الصفحة.
 * المنتج اللي له خيارات (مقاس، لون...) يودّي العميل لصفحة المنتج عشان يختار.
 * الملف يتحمّل أول مرة تنفتح فيها المعاينة فقط (QuickViewHost).
 */
import { useEffect, useState } from 'react';
import { Modal } from '@salla.sa/twilight-theme-engine/modal';
import { Link, Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { clip, plainText } from '../../lib/seo';
import { discountPercent } from '../../lib/cardExtras';

type Detail = Product & { description?: string; images?: { url?: string; alt?: string }[]; options?: unknown[]; is_out_of_stock?: boolean };

export function QuickView({ productId, onClose }: { productId: number | null; onClose: () => void }) {
  const { locale, t } = useTranslation();
  const en = locale === 'en';
  const { format } = useMoney();
  const [data, setData] = useState<Detail | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (productId == null) return;
    let alive = true;
    setData(null);
    setFailed(false);
    setActive(0);
    productApi
      .find(String(productId))
      .then((p) => alive && setData(p as Detail))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [productId]);

  const images = (data?.images?.length ? data.images : data?.image ? [data.image] : []).filter((i) => i?.url).slice(0, 6);
  const hasOptions = !!data?.options?.length;
  const pct = data ? discountPercent(data) : null;
  const summary = data ? clip(plainText(data.description).replace(/^(وصف المنتج|الوصف)\s*:?\s*/, ''), 220) : '';

  return (
    <Modal isOpen={productId != null} onClose={onClose} size="lg">
      <div className="x-qv" aria-label={t('blocks.theme.quick_view', 'Quick view')}>
        <button type="button" className="x-qv__close" onClick={onClose} aria-label={t('blocks.theme.close', 'Close')}>
          <i className="sicon-cancel" aria-hidden="true" />
        </button>
        {!data && !failed && <p className="x-side-cart__note">{t('blocks.theme.loading', 'Loading…')}</p>}
        {failed && <p className="x-side-cart__note">{t('blocks.theme.could_not_load_the_product', 'Could not load the product.')}</p>}
        {data && (
          <div className="x-qv__grid">
            <div className="x-qv__media">
              {images[active]?.url && (
                <Image src={images[active].url!} alt={images[active].alt || data.name} width={480} height={480} />
              )}
              {images.length > 1 && (
                <div className="x-qv__thumbs">
                  {images.map((img, i) => (
                    <button
                      type="button"
                      key={img.url}
                      className={`x-qv__thumb${i === active ? ' is-active' : ''}`}
                      onClick={() => setActive(i)}
                      aria-label={`${t('blocks.theme.image', 'Image')} ${i + 1}`}
                    >
                      <Image src={img.url!} alt="" width={64} height={64} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="x-qv__info">
              {data.brand?.name && <div className="x-qv__brand">{data.brand.name}</div>}
              <h2 className="x-qv__name">{data.name}</h2>
              <div className="x-qv__price">
                {format((data.is_on_sale && data.sale_price ? data.sale_price : data.price) as number)}
                {data.is_on_sale && data.regular_price ? <del>{format(data.regular_price)}</del> : null}
                {pct ? <span className="x-qv__off">{t('blocks.theme.percent_off', '{pct}% off').replace('{pct}', String(pct))}</span> : null}
              </div>
              {summary && <p className="x-qv__summary">{summary}</p>}
              {data.is_out_of_stock ? (
                <p className="x-qv__stock">{t('blocks.theme.out_of_stock', 'Out of stock')}</p>
              ) : hasOptions ? (
                <Link to={data.url} onClick={onClose} className="btn btn--primary x-qv__cta">
                  {t('blocks.theme.choose_options', 'Choose options')}
                </Link>
              ) : (
                <SallaAddProductButton
                  productId={data.id as number}
                  productStatus={data.status}
                  productType={data.type}
                  width="wide"
                  className="x-qv__cta"
                />
              )}
              <Link to={data.url} onClick={onClose} className="x-qv__more">
                {t('blocks.theme.view_full_details', 'View full details')}
              </Link>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
