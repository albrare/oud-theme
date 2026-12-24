/** شريط صغير عائم يظهر لما يكون في المقارنة منتجين أو أكثر، ويودّي لصفحة المقارنة. */
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useCompareList } from '../../hooks/useCompareList';
import { clearCompare } from '../../lib/compareList';

export function CompareBar({ hidden = false }: { hidden?: boolean }) {
  const { locale, t } = useTranslation();
  const en = locale === 'en';
  const ids = useCompareList();
  if (hidden || ids.length < 2) return null;
  return (
    <div className="x-compare-bar" role="region" aria-label={t('blocks.theme.compare_products', 'Compare products')}>
      <Link to="/compare" className="x-compare-bar__go">
        {`${t('blocks.theme.compare', 'Compare')} (${ids.length})`}
      </Link>
      <button type="button" className="x-compare-bar__clear" onClick={() => clearCompare()} aria-label={t('blocks.theme.clear_comparison', 'Clear comparison')}>
        <i className="sicon-cancel" aria-hidden="true" />
      </button>
    </div>
  );
}
