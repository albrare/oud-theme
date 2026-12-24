import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, act, fireEvent, cleanup } from '@testing-library/react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { DesktopBuyBar } from '../../../app/components/extras/DesktopBuyBar';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ locale: 'ar', isRTL: true, t: (k: string, f?: string) => f ?? k }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (amount: unknown) => `${amount} ر.س` }),
}));

type ObserverCallback = (entries: Array<{ isIntersecting: boolean; boundingClientRect: { top: number } }>) => void;
let fire: ObserverCallback = () => {};

class FakeObserver {
  constructor(cb: ObserverCallback) {
    fire = cb;
  }
  observe() {}
  disconnect() {}
}

const product = (extra: Record<string, unknown> = {}) =>
  ({ id: 7, name: 'كرسي رحلات', price: 140, sale_price: 77, is_on_sale: true, image: { url: 'x.jpg' }, ...extra }) as unknown as Product;

function renderWithForm(p: Product) {
  return render(
    <>
      <div id="product-7">
        <form className="product-form" />
      </div>
      <DesktopBuyBar product={p} />
    </>
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('DesktopBuyBar', () => {
  it('stays hidden until the add-to-cart form has scrolled off the top', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = renderWithForm(product());
    const bar = container.querySelector('.x-buybar')!;
    expect(bar.classList.contains('is-visible')).toBe(false);

    // Form still below the screen: not yet reached, so no bar.
    act(() => fire([{ isIntersecting: false, boundingClientRect: { top: 900 } }]));
    expect(bar.classList.contains('is-visible')).toBe(false);

    act(() => fire([{ isIntersecting: false, boundingClientRect: { top: -400 } }]));
    expect(bar.classList.contains('is-visible')).toBe(true);
    expect(bar.textContent).toContain('77 ر.س');

    act(() => fire([{ isIntersecting: true, boundingClientRect: { top: 100 } }]));
    expect(bar.classList.contains('is-visible')).toBe(false);
  });

  it('submits the page form, so options and quantity are validated in one place', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = renderWithForm(product());
    const form = container.querySelector('form')!;
    const submit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener('submit', submit);

    fireEvent.click(container.querySelector('.x-buybar__btn')!);
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('renders nothing for a sold-out product', () => {
    const { container } = renderWithForm(product({ is_out_of_stock: true, status: 'out' }));
    expect(container.querySelector('.x-buybar')).toBeNull();
  });
});
