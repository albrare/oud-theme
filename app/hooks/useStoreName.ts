import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

/**
 * The store's name for image alt text. Returns '' when there is no
 * TwilightProvider (isolated component tests), instead of throwing.
 * useTwilight is always called, so hook order never changes.
 */
export function useStoreName(): string {
  try {
    return useTwilight().store?.name ?? '';
  } catch {
    return '';
  }
}
