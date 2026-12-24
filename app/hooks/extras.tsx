/**
 * Theme extras registered in their hook slots (instead of injected JavaScript):
 * product-page extras, deferred analytics, the floating WhatsApp button and the footer badge.
 */
import { hookRegistry, type HookContext } from '@salla.sa/twilight-theme-engine/hooks';
import { ProductExtras, type ExtrasProductLike } from '../components/extras/ProductExtras';
import { Clarity } from '../components/extras/Clarity';
import { FooterBadge } from '../components/extras/FooterBadge';
import { WhatsAppFloat } from '../components/extras/WhatsAppFloat';

export function registerExtrasHooks() {
  // Delivery estimate, low stock, trust box and wholesale request — after the add-to-cart form.
  hookRegistry.register(
    'product:single.description.end',
    (context: HookContext) => {
      const { product } = context as { product?: ExtrasProductLike };
      if (!product) return null;
      return <ProductExtras product={product} />;
    },
    40
  );

  // Microsoft Clarity, deferred until the first interaction (`clarity_id` setting).
  hookRegistry.register('body:end', () => <Clarity />, 30);

  // Floating WhatsApp button (`whatsapp_number` setting) — above the bottom bar on phones.
  hookRegistry.register('body:end', () => <WhatsAppFloat />, 35);

  // Verification badge — once, in the footer (`badge_image` setting).
  hookRegistry.register('footer:end', () => <FooterBadge />, 40);
}
