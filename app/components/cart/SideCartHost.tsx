/**
 * يستمع لطلب فتح السلة الجانبية، ويحمّل كودها أول مرة تنفتح بس (ما يثقّل أول تحميل).
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { SIDE_CART_EVENT } from './sideCartEvents';

const SideCart = lazy(() => import('./SideCart').then((m) => ({ default: m.SideCart })));

export function SideCartHost() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener(SIDE_CART_EVENT, onOpen);
    return () => window.removeEventListener(SIDE_CART_EVENT, onOpen);
  }, []);

  if (!loaded) return null;
  return (
    <Suspense>
      <SideCart isOpen={open} onClose={() => setOpen(false)} />
    </Suspense>
  );
}
