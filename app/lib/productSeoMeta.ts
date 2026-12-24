import { api } from '@salla.sa/twilight-theme-engine/api/client';

export type ProductSeoMeta = { title?: string; description?: string };

/**
 * عنوان ووصف السيو المكتوبين للمنتج في سلة. طلب تفاصيل المنتج في المحرك ما يطلبهم،
 * وسلة ترجعهم بس مع `with[]=metadata`. أي خطأ يرجع null فالصفحة تكمل بالاسم والوصف.
 */
export async function productSeoMeta(id: string | number): Promise<ProductSeoMeta | null> {
  try {
    const res = await api
      .get(`products/${id}/details?with[]=metadata`)
      .json<{ data?: { metadata?: ProductSeoMeta | null } }>();
    const meta = res?.data?.metadata;
    return meta && (meta.title || meta.description) ? meta : null;
  } catch {
    return null;
  }
}
