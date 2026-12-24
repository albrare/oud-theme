import { createFileRoute } from '@tanstack/react-router';
import { Product } from '@salla.sa/twilight-theme-engine/routes/product';
import type { ProductPageProps } from '@salla.sa/twilight-theme-engine/routes/product';
import { ProductPendingPreview } from '@salla.sa/twilight-theme-engine/skeleton';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { ProductPage } from '../components/product/ProductPage';
import { productHead } from '../lib/seo';
import { productSeoMeta } from '../lib/productSeoMeta';

export const Route = createFileRoute('/{-$locale}/$slug/p{$id}')({
  loader: async ({ params }): Promise<ProductPageProps> => {
    // Keep the product's own category trail instead of the page the visitor came from.
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage?.removeItem('breadcrumb-referrer');
      }
    } catch {
      /* private mode */
    }
    // Hidden or deleted product: the engine throws notFound(), which answers with the
    // 404 page and a real HTTP 404 (no redirect home), so search engines drop the URL.
    // The engine's details request leaves out the product's SEO fields, so they are
    // fetched alongside it for the page title and description.
    const [data, metadata] = await Promise.all([
      Product.loader({ params: { id: params.id }, locale: params.locale }),
      productSeoMeta(params.id),
    ]);
    return metadata ? { ...data, product: { ...data.product, metadata } as ProductPageProps['product'] } : data;
  },
  head: withHead(Product, (head, ctx, data) => productHead(head, ctx, data)),
  pendingComponent: () => <ProductPendingPreview />,
  component: ProductComponent,
});

function ProductComponent() {
  const data: ProductPageProps = Route.useLoaderData();
  // Remount for each product so the previous product's state resets.
  return <ProductPage key={data.product.id} {...data} />;
}
