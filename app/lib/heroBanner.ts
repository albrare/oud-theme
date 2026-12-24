/**
 * v1.0.1 — the theme's own hero photo, bundled by Vite from `app/assets/hero/` (no external URL,
 * no hotlinking). Used by the hero block when the merchant has not uploaded an image and
 * `demo_image` is on (default). Desktop: the full photo; phones (< 768px): a right-side 4:5 crop.
 * The photos leave their left side empty for the text.
 */
import desktop from '../assets/hero/hero-banner.jpg';
import mobile from '../assets/hero/hero-banner-m.jpg';

export const HERO_BANNER = {
  desktop,
  mobile,
  width: 1456,
  height: 820,
  mobileWidth: 656,
  mobileHeight: 820,
} as const;
