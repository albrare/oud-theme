import { createFileRoute } from '@tanstack/react-router';
import { ProductListing } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { listingHead, systemPageSeo, type ThemeListData } from '../lib/seo';

const SOURCES = ['latest', 'sales', 'offers', 'reorder'] as const;
type Source = (typeof SOURCES)[number];

/**
 * Fork of the engine's `/products` route (`.twilight/products.tsx`): same loader; the best-sellers
 * and offers lists may get a theme title, description and intro (`SYSTEM_PAGES` in lib/seo.ts).
 * Upgrade notes: FORKS.md.
 */
export const Route = createFileRoute('/{-$locale}/products')({
  validateSearch: (search: Record<string, unknown>) => {
    const page = Number(search.page) || 1;
    const sort = (search.sort as string) || undefined;
    const source = SOURCES.find((s) => s === search.source) ?? 'latest';
    return { source: source as Source, ...(page > 1 ? { page } : {}), ...(sort ? { sort } : {}) };
  },
  loaderDeps: ({ search }) => ({ source: search.source, page: search.page, sort: search.sort }),
  loader: async ({ deps, params }): Promise<ThemeListData> => {
    const data = await ProductListing.loader({
      params: { source: deps.source },
      search: { page: deps.page, sort: deps.sort },
      locale: params.locale,
    });
    return { ...data, seoExtra: systemPageSeo(deps.source, params.locale) };
  },
  head: withHead(ProductListing, (head, ctx, data) => {
    const d = data as ThemeListData;
    return d.seoExtra ? listingHead(head, ctx, d) : head;
  }),
  pendingComponent: () => <ProductListing.Pending hideFilters />,
  component: ProductsComponent,
});

function ProductsComponent() {
  const data = Route.useLoaderData() as ThemeListData;
  return <ProductListing.Component {...data} />;
}
