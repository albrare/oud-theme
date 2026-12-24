import { useRouterState } from '@tanstack/react-router';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { HOME_ROUTE_ID, PAGE_ROUTE_ID } from '../lib/routeIds';
import { landingPageIds } from '../lib/landing';

/**
 * Whether the current page is a campaign landing page, shown with the minimal header and
 * footer (logo + cart, then copyright and payments only):
 *  - a custom page whose id is listed in the `landing_page_ids` setting, or
 *  - the home page while the `landing_home` switch is on (a store-wide campaign).
 * Read from the route match, so the server and the client agree (no layout shift).
 */
export function useLandingMode(): boolean {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, unknown> | undefined;
  const ids = landingPageIds(settings?.landing_page_ids);
  const homeOn = settings?.landing_home === true;
  return useRouterState({
    select: (state) =>
      (state.matches ?? []).some((match) => {
        if (match.routeId === HOME_ROUTE_ID) return homeOn;
        if (match.routeId !== PAGE_ROUTE_ID) return false;
        const id = String((match.params as { id?: unknown } | undefined)?.id ?? '');
        return ids.includes(id);
      }),
  });
}
