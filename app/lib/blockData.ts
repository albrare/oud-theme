/**
 * Readers for home/landing block fields (`twilight.json` → `data` prop). The API sends a
 * field's value in a few shapes (a dropdown as a string or `[{ value }]`, an image as a URL
 * or `{ url }`, products as a source config or a product list); these normalise them so
 * every theme block reads its data the same way. Pure functions, no React.
 */
import type { ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { blockLinkUrl } from './blockLink';
import { settingValue } from '../preset';

/** A trimmed string, or '' (numbers are stringified). */
export function text(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return '';
}

/** An image field: a URL string or `{ url }`. */
export function image(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  const url = (v as { url?: unknown } | null | undefined)?.url;
  return typeof url === 'string' ? url.trim() : '';
}

/** A dropdown's value when it is one of `allowed`, else `fallback`. */
export function choice<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  const value = settingValue(v);
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/** A switch: `true`/`false`, else `fallback` (an unsaved switch keeps its default). */
export function flag(v: unknown, fallback: boolean): boolean {
  return v === true ? true : v === false ? false : fallback;
}

/** A number field within [min, max], else `fallback`. */
export function count(v: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  return typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

/**
 * A `variable-list` link field: a URL string, an item with `url`/`url__type`, or a list of
 * either (the first wins). '' when it goes nowhere.
 */
export function link(v: unknown): string {
  const first = Array.isArray(v) ? v[0] : v;
  if (typeof first === 'string') return first.trim() === '#' ? '' : first.trim();
  if (first && typeof first === 'object') return blockLinkUrl(first as { url?: unknown; url__type?: unknown }) ?? '';
  return '';
}

/** The link of a collection item whose link field has id `key` (`url` by default). */
export function itemLink(item: Record<string, unknown> | null | undefined, key = 'url'): string {
  if (!item) return '';
  const direct = item[key];
  if (direct && typeof direct === 'object' && !Array.isArray(direct)) return link(direct);
  return blockLinkUrl({ url: direct, url__type: item[`${key}__type`] }) ?? '';
}

/** A collection field as a list of plain objects. */
export function items<T extends Record<string, unknown> = Record<string, unknown>>(v: unknown): T[] {
  return Array.isArray(v) ? (v.filter((i) => i && typeof i === 'object') as T[]) : [];
}

export interface ProductsSource {
  source: ProductsListSource;
  source_value?: number | number[];
}

/**
 * A products field: the source config the API sends for a «products» source dropdown
 * (`{ source, source_value }`), or the merchant's picked products (a product list). Null when
 * nothing is chosen.
 */
export function productsSource(v: unknown): ProductsSource | null {
  if (Array.isArray(v)) {
    const ids = v
      .map((p) => Number((p as { id?: unknown } | null)?.id ?? p))
      .filter((id) => Number.isInteger(id) && id > 0);
    return ids.length ? { source: 'selected' as ProductsListSource, source_value: ids } : null;
  }
  if (v && typeof v === 'object' && 'source' in v) {
    const cfg = v as { source?: unknown; source_value?: unknown };
    if (typeof cfg.source !== 'string' || !cfg.source) return null;
    const raw = cfg.source_value;
    const value =
      typeof raw === 'number'
        ? raw
        : Array.isArray(raw)
          ? raw.map(Number).filter((n) => Number.isFinite(n))
          : typeof raw === 'string' && raw.trim() && Number.isFinite(Number(raw))
            ? Number(raw)
            : undefined;
    return { source: cfg.source as ProductsListSource, ...(value !== undefined && { source_value: value }) };
  }
  return null;
}

/** A categories dropdown (`source: categories`): the picked categories. */
export interface CategoryLike {
  id?: number | string;
  name?: string;
  url?: string;
  image?: string;
  icon?: string;
}
export function categories(v: unknown): CategoryLike[] {
  return items<Record<string, unknown>>(v)
    .map((c) => ({
      id: c.id as number | string | undefined,
      name: text(c.name),
      url: text(c.url),
      image: image(c.image),
      icon: text(c.icon),
    }))
    .filter((c) => c.name && c.url);
}

/** Days, hours, minutes and seconds left until `target` (all 0 once it has passed). */
export function timeLeft(target: number, now: number) {
  const ms = Math.max(0, target - now);
  const s = Math.floor(ms / 1000);
  return {
    done: ms <= 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/**
 * A merchant-entered date/time («2026-12-31», «2026-12-31 20:00», ISO) as a timestamp, read
 * as Saudi time (UTC+3) when it has no zone. NaN when it isn't a date.
 */
export function parseDeadline(v: unknown): number {
  const raw = text(v);
  if (!raw) return NaN;
  const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) {
    const [, y, mo, d, h = '23', mi = '59', se = '59'] = m;
    const pad = (n: string) => n.padStart(2, '0');
    return Date.parse(`${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}:${pad(se)}+03:00`);
  }
  return Date.parse(raw);
}
