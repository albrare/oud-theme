/**
 * «مختارات لك» في آخر الصفحة الرئيسية: منتجات مشابهة لآخر منتج شافه العميل
 * (من «منتجات مشابهة» في سلة)، وتختفي لزائر جديد ما شاف شي. تتحمّل لما يوصلها العميل.
 */
import { useEffect, useState } from 'react';
import { RenderWhenVisible } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsSlider } from '../home';
import { readRecent } from '../../lib/recentlyViewed';

export function ForYou() {
  const { locale, t } = useTranslation();
  const [lastId, setLastId] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setLastId(readRecent()[0] ?? null);
  }, []);

  if (!lastId || count === 0) return null;
  return (
    <RenderWhenVisible estimatedHeight="0px">
      <div className="container x-for-you">
        <ProductsSlider
          data={{
            products: { source: 'related' as ProductsListSource, source_value: [lastId] },
            title: t('blocks.theme.picked_for_you', 'Picked for you'),
            display_all_url: '',
          }}
          onResolve={setCount}
        />
      </div>
    </RenderWhenVisible>
  );
}
