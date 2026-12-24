import { createFileRoute } from '@tanstack/react-router';
import { ProductListing, listingSearch } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { loadListingSeo } from '../lib/categorySeo';
import { listingHead, type ThemeListData } from '../lib/seo';

/**
 * Fork of the engine's brand route (`.twilight/brands.$id.tsx`): same loader plus the brand's
 * Optional theme texts (`app/data/seo/b-<id>.json`: intro, most-requested list, FAQ). The head uses the
 * brand's own SEO data from Salla (`metadata.title/description`) with the short
 * « | <store>» suffix instead of the full store title, plus CollectionPage/ItemList JSON-LD.
 * Upgrade notes: FORKS.md.
 */
export const Route = createFileRoute('/{-$locale}/brands/$id')({
  ...listingSearch,
  loader: async ({ deps, params }): Promise<ThemeListData> => {
    const [data, seoExtra] = await Promise.all([
      ProductListing.loader({ params: { source: 'brands', id: params.id }, search: deps, locale: params.locale }),
      loadListingSeo('b', params.id, params.locale),
    ]);
    return { ...data, seoExtra };
  },
  head: withHead(ProductListing, (head, ctx, data) => listingHead(head, ctx, data as ThemeListData)),
  pendingComponent: () => <ProductListing.BrandPending />,
  component: BrandComponent,
});

function BrandComponent() {
  const data = Route.useLoaderData() as ThemeListData;
  return <ProductListing.Component {...data} />;
}
