/** فتح السلة الجانبية من أي مكان: `openSideCart()`. */
export const SIDE_CART_EVENT = 'br:side-cart:open';

export function openSideCart(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SIDE_CART_EVENT));
}

/**
 * ضغطة أيقونة السلة في الهيدر: تفتح السلة الجانبية بدل صفحة السلة.
 * تترك الضغطة عادية (صفحة السلة) لو العميل في صفحة السلة أصلاً، أو ضغط مع Ctrl/Cmd/Shift
 * أو بالزر الأوسط (فتح في تبويب جديد).
 */
export function interceptCartClick(event: { preventDefault: () => void; ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; button?: number }, pathname: string): boolean {
  if (event.ctrlKey || event.metaKey || event.shiftKey || (event.button ?? 0) !== 0) return false;
  if (/\/cart\/?$/.test(pathname)) return false;
  event.preventDefault();
  openSideCart();
  return true;
}
