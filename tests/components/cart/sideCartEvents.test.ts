import { describe, it, expect, vi } from 'vitest';
import { interceptCartClick, SIDE_CART_EVENT } from '../../../app/components/cart/sideCartEvents';

function click(extra: Record<string, unknown> = {}) {
  return { preventDefault: vi.fn(), button: 0, ...extra };
}

describe('interceptCartClick', () => {
  it('opens the side cart instead of the cart page', () => {
    const onOpen = vi.fn();
    window.addEventListener(SIDE_CART_EVENT, onOpen);
    const e = click();
    expect(interceptCartClick(e, '/ar/products')).toBe(true);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(onOpen).toHaveBeenCalledTimes(1);
    window.removeEventListener(SIDE_CART_EVENT, onOpen);
  });

  it('leaves the click alone on the cart page and for new-tab clicks', () => {
    for (const [e, path] of [
      [click(), '/ar/cart'],
      [click({ ctrlKey: true }), '/ar'],
      [click({ metaKey: true }), '/ar'],
      [click({ button: 1 }), '/ar'],
    ] as const) {
      expect(interceptCartClick(e, path)).toBe(false);
      expect(e.preventDefault).not.toHaveBeenCalled();
    }
  });
});
