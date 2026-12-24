import { lazy, Suspense } from 'react';
import { Scripts, Outlet } from '@tanstack/react-router';
import { TwilightProvider } from '@salla.sa/twilight-theme-engine';
import {
  createTwilightRootRoute,
  getTwilightContext,
  ThemeHeadContent,
  ThemeStylesheet,
} from '@salla.sa/twilight-theme-engine/tanstack';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import themeTranslations from 'virtual:twilight/theme-translations';
import devSchema from 'virtual:twilight/schema';
import { ThemeLayout } from '../components/layout/ThemeLayout';
import { HOME_ROUTE_ID, PRODUCT_ROUTE_ID } from '../lib/routeIds';
import { brandSuffix, withNotFoundHead, withStoreGraph, type StoreLike } from '../lib/seo';

const storeShortName = (store?: StoreLike) => brandSuffix({ settings: { store } });
import appCssUrl from '../styles/app.css?url';
import homeCriticalCss from '../styles/critical.scss?inline';
import productCriticalCss from '../styles/critical-product.scss?inline';

// Dev-only: reads the theme's local twilight.json (settings + components),
// fills defaults, and lets you edit them live. Imported from the engine's `/dev`
// subpath under an import.meta.env.DEV gate so it is tree-shaken from prod builds.
const DevSettingsWidget = import.meta.env.DEV
  ? lazy(() =>
      import('@salla.sa/twilight-theme-engine/dev').then((m) => ({ default: m.DevSettingsWidget }))
    )
  : null;

// The engine's root head (store defaults), read off a bare root route so we can wrap it
// without importing engine internals.
type RootHeadCtx = { matches?: { status?: string; globalNotFound?: boolean }[]; params?: Record<string, string> };
type RootHead = (ctx: RootHeadCtx) => Record<string, unknown>;
const engineRootHead: RootHead =
  (createTwilightRootRoute()({}) as { options?: { head?: RootHead } } | undefined)?.options?.head ?? (() => ({}));

export const Route = createTwilightRootRoute()({
  shellComponent: RootComponent,
  // A 404 (HTTP 404 from the engine) gets its own title and noindex.
  head: (ctx: RootHeadCtx) => {
    const result = engineRootHead(ctx);
    let locale = ctx.params?.locale;
    let pathname: string | undefined;
    let store: StoreLike | undefined;
    try {
      const twilight = getTwilightContext();
      locale ||= twilight.locale;
      pathname = twilight.location?.pathname;
      // The store's own data (name, URL, logo, contacts, social), read loosely.
      const loose = twilight as unknown as { settings?: { store?: StoreLike }; store?: StoreLike };
      store = loose.settings?.store ?? loose.store;
    } catch {
      /* context not ready */
    }
    // + the store's identity (OnlineStore/WebSite JSON-LD) on every page but the blog.
    return withStoreGraph(withNotFoundHead(result, ctx.matches, locale, storeShortName(store)), pathname, store);
  },
});

// Server-only strings: the client bundle skips them; hydration adopts the inlined <style> by its href.
const CRITICAL_CSS = {
  [HOME_ROUTE_ID]: import.meta.env.SSR ? homeCriticalCss : '',
  [PRODUCT_ROUTE_ID]: import.meta.env.SSR ? productCriticalCss : '',
};

function RootComponent() {
  const ctx = getTwilightContext();
  return (
    <html lang={ctx.locale} dir={ctx.dir} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Home and product paint from inline critical CSS; `bootClient` adds the full sheet once
            their first screen has painted. Other routes: the full sheet blocks, as before. */}
        <ThemeStylesheet href={appCssUrl} critical={CRITICAL_CSS} />
        <ThemeHeadContent />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          To get full functionality of this site you need to enable JavaScript.
          <a href="https://www.enable-javascript.com/" rel="noreferrer" target="_blank">
            To enable JavaScript on webpage
          </a>
          .
        </noscript>
        <TwilightProvider
          translations={themeTranslations}
          layout={ThemeLayout}
          toastMobilePosition="top-center"
        >
          <Outlet />
        </TwilightProvider>
        <TanStackRouterDevtools position="bottom-right" />
        {DevSettingsWidget && (
          <Suspense fallback={null}>
            <DevSettingsWidget schema={devSchema} />
          </Suspense>
        )}
        <Scripts />
      </body>
    </html>
  );
}
