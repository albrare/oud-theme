/**
 * The core theme sections: home blocks that also compose landing pages (a Salla custom page
 * of type «customised» renders the blocks the merchant places on it — `page/PageSingle.tsx`).
 * Keys are the `twilight.json` paths without `home.`.
 */
import type { ComponentType } from 'react';
import { Hero } from './Hero';
import { Benefits } from './Benefits';
import { Countdown } from './Countdown';
import { Quotes } from './Quotes';
import { ImageText } from './ImageText';
import { CtaBand } from './CtaBand';
import { Spotlight } from './Spotlight';
import { CollectionRail } from './CollectionRail';
import { Faq } from '../Faq';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SectionComponent = ComponentType<{ data: any }>;

export const CORE_SECTIONS: Record<string, SectionComponent> = {
  hero: Hero,
  'product-spotlight': Spotlight,
  benefits: Benefits,
  countdown: Countdown,
  quotes: Quotes,
  faq: Faq,
  'image-text': ImageText,
  'collection-rail': CollectionRail,
  'cta-band': CtaBand,
};

/** Wrapper config per section (`registerHomeComponentConfig`). */
export const CORE_SECTION_CONFIG = {
  // The hero is usually the LCP: in the server HTML, never deferred.
  hero: { renderOnMount: true, className: 's-block s-block--hero' },
  // FAQ text (and its FAQPage JSON-LD) must be in the server HTML for search engines.
  faq: { renderOnMount: true },
  'product-spotlight': { height: '520px' },
  'collection-rail': { height: '260px' },
} as const;
