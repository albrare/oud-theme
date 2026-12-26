/**
 * Home hero with the theme's bundled image (no merchant image): the image is an illustrative image, so its
 * alt text comes from the locale key `blocks.theme.hero_demo_alt` (AR/EN, says «صورة توضيحية» /
 * "Illustrative image"), not from the title; a merchant image keeps the title as alt.
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import ar from '../../../locales/ar.json';
import en from '../../../locales/en.json';
import { Hero } from '../../../app/components/home/sections/Hero';

const T: Record<string, string> = ar as Record<string, string>;

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (k: string, fb?: string) => T[k] ?? fb ?? k, locale: 'ar' }),
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({ useTwilight: () => ({ store: { name: 'متجر' } }) }));
vi.mock('@salla.sa/twilight-theme-engine/utils/cdn-image', () => ({
  getCdnImageUrl: (u?: string) => u,
  getCdnImageSrcSet: () => undefined,
}));

describe('Hero — bundled illustrative image', () => {
  it('has AR and EN alt texts that call it an illustrative image', () => {
    const a = (ar as Record<string, string>)['blocks.theme.hero_demo_alt'];
    const e = (en as Record<string, string>)['blocks.theme.hero_demo_alt'];
    expect(a).toMatch(/^صورة توضيحية: \S/);
    expect(e).toMatch(/^Illustrative image: \S/);
    expect(`${a} ${e}`).not.toMatch(/حقيقي|real photo/i);
  });

  it('shows the bundled image with the illustrative alt when no image is uploaded', () => {
    const { container } = render(<Hero data={{ title: 'عنوان البنر', position: 1 }} />);
    const img = container.querySelector('img.hero__demo-img') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('alt')).toBe(T['blocks.theme.hero_demo_alt']);
    expect(img.getAttribute('src')).toMatch(/hero-banner\.jpg/);
    expect(container.querySelector('source')?.getAttribute('srcset')).toMatch(/hero-banner-m\.jpg/);
    expect(container.querySelector('h1')?.textContent).toBe('عنوان البنر');
  });

  it('uses the title as alt for a merchant image, and shows no image when the demo image is off', () => {
    const { container, rerender } = render(
      <Hero data={{ title: 'عنوان', image: 'https://cdn.salla.sa/x.jpg', position: 1 }} />
    );
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('عنوان');
    rerender(<Hero data={{ title: 'عنوان', demo_image: false, position: 1 }} />);
    expect(container.querySelector('img')).toBeNull();
  });
});
