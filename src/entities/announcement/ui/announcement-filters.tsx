import { useLayoutEffect, useRef, useState } from 'react'
import {
  CATEGORY_FILTERS,
  type CategoryFilter,
} from '../model/filter-announcements'

interface PillRect {
  x: number
  y: number
  width: number
  height: number
}

// Presentational search + category controls. State lives in the page (via
// useAnnouncementFilters), so the feed and bookmarks share one control surface.
export function AnnouncementFilters({
  query,
  category,
  onQueryChange,
  onCategoryChange,
}: {
  query: string
  category: CategoryFilter
  onQueryChange: (value: string) => void
  onCategoryChange: (value: CategoryFilter) => void
}) {
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  const [pill, setPill] = useState<PillRect | null>(null)
  const activeIndex = CATEGORY_FILTERS.indexOf(category)

  // Track the selected chip's box so a single pill can slide between chips
  // instead of the fill jumping. Indexed (not `:has`) to stay jsdom-safe, and
  // re-measured on selection and on resize (wrapping changes the geometry).
  useLayoutEffect(() => {
    const fieldset = fieldsetRef.current
    if (!fieldset) {
      return
    }
    const measure = () => {
      const chips = fieldset.querySelectorAll<HTMLElement>('[data-chip]')
      const active = chips[activeIndex]
      if (!active) {
        return
      }
      setPill({
        x: active.offsetLeft,
        y: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [activeIndex])

  return (
    <div className="feed__controls">
      <input
        type="search"
        className="feed__search"
        placeholder="Search by title"
        aria-label="Search announcements by title"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <fieldset className="feed__filters" ref={fieldsetRef}>
        <legend className="visually-hidden">Filter by category</legend>
        {pill ? (
          <span
            className="chip-pill"
            aria-hidden="true"
            style={{
              transform: `translate(${pill.x}px, ${pill.y}px)`,
              width: pill.width,
              height: pill.height,
            }}
          />
        ) : null}
        {CATEGORY_FILTERS.map((option) => (
          <label key={option} data-chip={true} className="chip">
            <input
              type="radio"
              name="category"
              className="visually-hidden"
              checked={category === option}
              onChange={() => onCategoryChange(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
