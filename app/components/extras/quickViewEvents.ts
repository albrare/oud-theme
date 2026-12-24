/** فتح المعاينة السريعة لمنتج من أي مكان. */
export const QUICK_VIEW_EVENT = 'br:quick-view:open';

export function openQuickView(productId: number): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(QUICK_VIEW_EVENT, { detail: { productId: Number(productId) } }));
  }
}
