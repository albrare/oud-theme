/** يستمع لطلب المعاينة السريعة ويحمّل كودها أول مرة بس. */
import { lazy, Suspense, useEffect, useState } from 'react';
import { QUICK_VIEW_EVENT } from './quickViewEvents';

const QuickView = lazy(() => import('./QuickView').then((m) => ({ default: m.QuickView })));

export function QuickViewHost() {
  const [productId, setProductId] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = Number((e as CustomEvent<{ productId?: number }>).detail?.productId);
      if (!Number.isInteger(id) || id <= 0) return;
      setLoaded(true);
      setProductId(id);
    };
    window.addEventListener(QUICK_VIEW_EVENT, onOpen);
    return () => window.removeEventListener(QUICK_VIEW_EVENT, onOpen);
  }, []);

  if (!loaded) return null;
  return (
    <Suspense>
      <QuickView productId={productId} onClose={() => setProductId(null)} />
    </Suspense>
  );
}
