import { createFileRoute } from '@tanstack/react-router';
import { ProductListing, listingSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { loadListingSeo } from '../lib/categorySeo';
import { listingHead, type ThemeListData } from '../lib/seo';

/**
 * Fork of the engine's category route (`.twilight/$slug.c$id.tsx`): same loader, plus the
 * optional theme SEO texts for this category (`app/data/seo/c-<id>.json`), and a head built by `listingHead` (title rules,
 * page-specific description, CollectionPage/ItemList/FAQPage JSON-LD). Upgrade notes: FORKS.md.
 */
export const Route = createFileRoute('/{-$locale}/$slug/c{$id}')({
  ...listingSearch,
  loader: async ({ deps, params }): Promise<ThemeListData> => {
    const [data, seoExtra] = await Promise.all([
      ProductListing.loader({ params: { id: params.id }, search: deps, locale: params.locale }),
      loadListingSeo('c', params.id, params.locale),
    ]);
    return { ...data, seoExtra };
  },
  head: withHead(ProductListing, (head, ctx, data) => listingHead(head, ctx, data as ThemeListData)),
  pendingComponent: () => <ProductListing.Pending />,
  component: CategoryComponent,
});

function CategoryComponent() {
  const data = Route.useLoaderData() as ThemeListData;
  return <ProductListing.Component {...data} />;
}
