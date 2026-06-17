const WHITESPACE = /\s+/

/**
 * Capitalizes the first letter of each whitespace-separated word, collapsing
 * runs of whitespace to a single space. Remaining letters are preserved, so
 * acronyms such as "COVID-19" are not lower-cased.
 */
export function titleCase(value: string): string {
  return value
    .trim()
    .split(WHITESPACE)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
