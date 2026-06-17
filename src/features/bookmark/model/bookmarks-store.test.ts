import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  resetBookmarks,
  toggleBookmark,
  useBookmarkCount,
  useBookmarkIds,
  useIsBookmarked,
} from './bookmarks-store'

const STORAGE_KEY = 'gov-announcements:bookmarks'

const stored = (): number[] =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

afterEach(() => {
  localStorage.clear()
  resetBookmarks()
})

describe('bookmarks store', () => {
  it('toggles an id on and off and persists to localStorage', () => {
    act(() => toggleBookmark(3))
    expect(stored()).toEqual([3])
    act(() => toggleBookmark(3))
    expect(stored()).toEqual([])
  })

  it('reflects a toggle in the hooks', () => {
    const { result } = renderHook(() => useIsBookmarked(5))
    expect(result.current).toBe(false)
    act(() => toggleBookmark(5))
    expect(result.current).toBe(true)
  })

  it('hydrates from existing localStorage', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, 2]))
    resetBookmarks()
    const { result } = renderHook(() => useBookmarkIds())
    expect(result.current.has(1)).toBe(true)
    expect(result.current.has(2)).toBe(true)
  })

  it('tolerates malformed stored JSON without crashing', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json')
    resetBookmarks()
    const { result } = renderHook(() => useBookmarkCount())
    expect(result.current).toBe(0)
  })

  it('updates subscribers when another tab writes (storage event)', () => {
    const { result } = renderHook(() => useBookmarkCount())
    expect(result.current).toBe(0)

    act(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([7, 8]))
      globalThis.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEY,
          newValue: JSON.stringify([7, 8]),
        }),
      )
    })

    expect(result.current).toBe(2)
  })

  it("does not clobber another tab's concurrent write", () => {
    // Another tab persisted id 9; our store has not seen the event yet.
    localStorage.setItem(STORAGE_KEY, JSON.stringify([9]))

    // toggleBookmark re-reads storage before writing, so 9 survives next to 3.
    act(() => toggleBookmark(3))

    expect(stored().sort((a, b) => a - b)).toEqual([3, 9])
  })

  it('re-syncs when another tab clears storage (key === null)', () => {
    const { result } = renderHook(() => useBookmarkCount())
    act(() => toggleBookmark(4))
    expect(result.current).toBe(1)

    act(() => {
      localStorage.clear()
      // localStorage.clear() fires a storage event with key === null.
      globalThis.dispatchEvent(new StorageEvent('storage', { key: null }))
    })

    expect(result.current).toBe(0)
  })
})
