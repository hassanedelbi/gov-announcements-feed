import { describe, expect, it } from 'vitest'
import type { Announcement } from './announcement'
import { filterAnnouncements, isCategoryFilter } from './filter-announcements'

const items: Announcement[] = [
  {
    id: 1,
    title: 'Road Works Downtown',
    body: 'a',
    category: 'Transport',
    isUrgent: false,
  },
  {
    id: 4,
    title: 'Flu Vaccine Drive',
    body: 'b',
    category: 'Health',
    isUrgent: false,
  },
  {
    id: 7,
    title: 'Road Closure Notice',
    body: 'c',
    category: 'Infrastructure',
    isUrgent: true,
  },
]

describe('filterAnnouncements', () => {
  it('matches titles case-insensitively and trims the query', () => {
    expect(
      filterAnnouncements(items, '  ROAD  ', 'All').map((a) => a.id),
    ).toEqual([1, 7])
  })

  it('filters by category', () => {
    expect(filterAnnouncements(items, '', 'Health').map((a) => a.id)).toEqual([
      4,
    ])
  })

  it('applies query and category together', () => {
    expect(
      filterAnnouncements(items, 'road', 'Infrastructure').map((a) => a.id),
    ).toEqual([7])
  })

  it('returns everything for an empty query and All', () => {
    expect(filterAnnouncements(items, '', 'All')).toHaveLength(3)
  })
})

describe('isCategoryFilter', () => {
  it('accepts known filters and rejects anything else', () => {
    expect(isCategoryFilter('All')).toBe(true)
    expect(isCategoryFilter('Health')).toBe(true)
    expect(isCategoryFilter('Nope')).toBe(false)
  })
})
