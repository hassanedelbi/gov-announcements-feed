/**
 * Capitalizes the first letter of each space-separated word.
 *
 * Scoped to the source data (single-spaced, lowercase titles): it splits on a
 * single space only and preserves the remaining letters of each word (it does
 * not lowercase them).
 */
export function titleCase(value: string): string {
  return value
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
