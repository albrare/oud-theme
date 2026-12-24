import { useEffect, useState } from 'react';
import { COMPARE_EVENT, getCompare } from '../lib/compareList';

/** قائمة المقارنة الحالية، تتحدّث لما تتغير في أي مكان (وفي تبويب ثاني). تبدأ فاضية لين يكمل التحميل. */
export function useCompareList(): number[] {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    const sync = () => setIds(getCompare());
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return ids;
}
