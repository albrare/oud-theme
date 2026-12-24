/**
 * Anbar (oud) sections: «هرم العطر» and «اختر عطرك». Registered with the core sections in
 * `app/router.tsx`; declared in `twilight.json` (`home.scent-notes`, `home.scent-finder`).
 */
import type { SectionComponent } from '../sections';
import { ScentNotes } from './ScentNotes';
import { ScentFinder } from './ScentFinder';

export const NICHE_SECTIONS: Record<string, SectionComponent> = {
  'scent-notes': ScentNotes,
  'scent-finder': ScentFinder,
};

export const NICHE_SECTION_CONFIG: Record<string, { renderOnMount?: boolean; height?: string; className?: string }> = {
  'scent-notes': { height: '640px' },
  'scent-finder': { height: '560px' },
};
