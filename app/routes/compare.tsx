import { createFileRoute } from '@tanstack/react-router';
import { ComparePage } from '../components/extras/ComparePage';

/**
 * Product comparison page. The list lives in the shopper's browser, so the page is built
 * there, and it is kept out of Google (its content differs for every shopper).
 */
export const Route = createFileRoute('/{-$locale}/compare')({
  head: ({ params }) => ({
    meta: [
      { title: params.locale === 'en' ? 'Compare products' : 'مقارنة المنتجات' },
      { name: 'robots', content: 'noindex, follow' },
    ],
  }),
  component: ComparePage,
});
