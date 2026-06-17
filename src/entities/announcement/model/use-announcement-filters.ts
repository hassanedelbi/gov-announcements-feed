import { useSearchParams } from 'react-router'
import { type CategoryFilter, isCategoryFilter } from './filter-announcements'

// Search + category live in the URL query string, so the state is shareable and
// Back restores it as an ordinary history pop. Reused by the feed and bookmarks.
export function useAnnouncementFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const categoryParam = searchParams.get('category') ?? 'All'
  const category: CategoryFilter = isCategoryFilter(categoryParam)
    ? categoryParam
    : 'All'

  const update = (key: string, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        // Keep the URL clean: the default (empty query / "All") drops the param.
        if (value === '' || (key === 'category' && value === 'All')) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }

  return {
    query,
    category,
    setQuery: (value: string) => update('q', value),
    setCategory: (value: CategoryFilter) => update('category', value),
  }
}
