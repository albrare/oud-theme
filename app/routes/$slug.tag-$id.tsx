import { createFileRoute } from '@tanstack/react-router';
import { ProductListing, listingSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { loadListingSeo } from '../lib/categorySeo';
import { listingHead, type ThemeListData } from '../lib/seo';

/**
 * Fork of the engine's tag route (`.twilight/$slug.tag-$id.tsx`): same loader plus the optional theme
 * SEO texts for this tag (`app/data/seo/t-<id>.json`); head built by `listingHead`. Upgrade notes: FORKS.md.
 */
export const Route = createFileRoute('/{-$locale}/$slug/tag-{$id}')({
  ...listingSearch,
  loader: async ({ deps, params }): Promise<ThemeListData> => {
    const [data, seoExtra] = await Promise.all([
      ProductListing.loader({ params: { source: 'tags', id: params.id }, search: deps, locale: params.locale }),
      loadListingSeo('t', params.id, params.locale),
    ]);
    return { ...data, seoExtra };
  },
  head: withHead(ProductListing, (head, ctx, data) => listingHead(head, ctx, data as ThemeListData)),
  pendingComponent: () => <ProductListing.Pending hideFilters />,
  component: TagComponent,
});

function TagComponent() {
  const data = Route.useLoaderData() as ThemeListData;
  return <ProductListing.Component {...data} />;
}
