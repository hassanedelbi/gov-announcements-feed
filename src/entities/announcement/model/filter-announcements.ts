import { type Announcement, CATEGORIES } from './announcement'

// The category radio set: every category plus an "All" pass-through.
export const CATEGORY_FILTERS = ['All', ...CATEGORIES] as const
export type CategoryFilter = (typeof CATEGORY_FILTERS)[number]

// Clamp an arbitrary string (e.g. a hand-edited ?category=) back to a known
// filter, defaulting to "All".
export function isCategoryFilter(value: string): value is CategoryFilter {
  return (CATEGORY_FILTERS as readonly string[]).includes(value)
}

// Title search + category, applied together. Shared by the feed and bookmarks
// so both filter identically.
export function filterAnnouncements(
  items: readonly Announcement[],
  query: string,
  category: CategoryFilter,
): Announcement[] {
  const normalizedQuery = query.trim().toLowerCase()
  return items.filter((announcement) => {
    const matchesQuery =
      normalizedQuery === '' ||
      announcement.title.toLowerCase().includes(normalizedQuery)
    const matchesCategory =
      category === 'All' || announcement.category === category
    return matchesQuery && matchesCategory
  })
}
