/** Page ids from the `landing_page_ids` setting («12345, 67890» or a page URL with `page-<id>`). */
export function landingPageIds(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  return raw
    .split(/[\s,،]+/)
    .map((part) => part.match(/page-(\d+)/)?.[1] ?? part.replace(/\D/g, ''))
    .filter(Boolean);
}
