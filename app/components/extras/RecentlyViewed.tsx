/**
 * «شاهدتها مؤخراً» آخر صفحة المنتج: المنتجات اللي فتحها العميل قبل،
 * من متصفحه هو (lib/recentlyViewed.ts). تنقرا بعد التحميل عشان ما تختلف عن صفحة السيرفر،
 * وتتحمّل لما يوصلها العميل، وتختفي إذا ما فيه منتجات.
 */
import { useEffect, useState } from 'react';
import { RenderWhenVisible } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ProductsSlider } from '../home';
import { recordView } from '../../lib/recentlyViewed';

export function RecentlyViewed({ productId }: { productId: number }) {
  const { locale, t } = useTranslation();
  const [ids, setIds] = useState<number[]>([]);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setCount(null);
    setIds(recordView(Number(productId)));
  }, [productId]);

  if (!ids.length || count === 0) return null;

  return (
    <RenderWhenVisible estimatedHeight="0px">
      <div className="container x-recently-viewed">
        <ProductsSlider
          key={ids.join(',')}
          data={{
            products: { source: 'selected' as ProductsListSource, source_value: ids },
            title: t('blocks.theme.recently_viewed', 'Recently viewed'),
            display_all_url: '',
          }}
          onResolve={setCount}
        />
      </div>
    </RenderWhenVisible>
  );
}
