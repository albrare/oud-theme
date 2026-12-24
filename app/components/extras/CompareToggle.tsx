/** زر «قارن» للمنتج (في البطاقة وصفحة المنتج). */
import { useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { toggleCompare } from '../../lib/compareList';
import { useCompareList } from '../../hooks/useCompareList';

export function CompareToggle({ productId, withLabel = false }: { productId: number; withLabel?: boolean }) {
  const { locale, t } = useTranslation();
  const en = locale === 'en';
  const ids = useCompareList();
  const [full, setFull] = useState(false);
  const active = ids.includes(Number(productId));
  const label = active ? t('blocks.theme.remove_from_compare', 'Remove from compare') : t('blocks.theme.compare', 'Compare');

  return (
    <button
      type="button"
      className={`x-compare-toggle${active ? ' is-active' : ''}${withLabel ? ' has-label' : ''}`}
      aria-pressed={active}
      aria-label={label}
      title={full ? t('blocks.theme.you_can_compare_up_to_4_products', 'You can compare up to 4 products') : label}
      onClick={() => setFull(toggleCompare(Number(productId)) === 'full')}
    >
      <i className="sicon-swap-horizontal" aria-hidden="true" />
      {withLabel && <span>{label}</span>}
    </button>
  );
}
