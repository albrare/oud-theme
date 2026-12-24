import { createFileRoute } from '@tanstack/react-router';
import { ProductListing, searchListingSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { noindexHead, shortTitleHead } from '../lib/seo';

/**
 * Fork of the engine's search route (`.twilight/search.tsx`): same loader and components.
 * - Results pages are `noindex, follow`: Google should index categories and products, not
 *   endless search URLs, but still follow the product links on them.
 * Upgrade notes: FORKS.md.
 */
export const Route = createFileRoute('/{-$locale}/search')({
  ...searchListingSearch,
  loader: ({ deps, params }): Promise<ProductListLoaderData> =>
    ProductListing.loader({
      params: { source: 'search' },
      search: deps,
      locale: params.locale,
    }),
  head: withHead(ProductListing, (head, ctx) => shortTitleHead(noindexHead(head), ctx)),
  pendingComponent: () => <ProductListing.Pending />,
  component: SearchComponent,
});

function SearchComponent() {
  const data: ProductListLoaderData = Route.useLoaderData();
  return <ProductListing.Component {...data} />;
}
