/**
 * A product block's `limit` (how many products the merchant chose to show), as
 * the home blocks API sends it: a number, or the same as a string. Undefined
 * when it isn't a positive whole number, so the block falls back to the API's
 * own page size.
 */
export function blockLimit(value: unknown): number | undefined {
  const limit = typeof value === 'string' ? Number(value.trim()) : value;
  return typeof limit === 'number' && Number.isInteger(limit) && limit > 0 ? limit : undefined;
}

/**
 * The product grid runs five across on tablets and up. A count that leaves a short last
 * row there but fills rows of four (8, 12, 16…) reads better four across: 8 shows as
 * 4 + 4 instead of 5 + 3. Salla caps a block's hand-picked products at 8.
 */
export function fullRowsOfFour(count: number): boolean {
  return count > 4 && count % 5 !== 0 && count % 4 === 0;
}
