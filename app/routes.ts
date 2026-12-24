import type { VirtualRouteNode } from '@tanstack/virtual-file-routes';
import { route } from '@tanstack/virtual-file-routes';

// Add or replace routes here, e.g. `route('/faq', 'faq.tsx')` from '@tanstack/virtual-file-routes'.
export const routes: VirtualRouteNode[] = [
  // صفحة مقارنة المنتجات
  route('/compare', 'compare.tsx'),
];
