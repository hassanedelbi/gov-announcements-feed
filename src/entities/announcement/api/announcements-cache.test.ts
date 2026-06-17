import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Announcement } from '../model/announcement'
import {
  cacheAnnouncement,
  getCachedAnnouncement,
  loadAllAnnouncements,
  resetAnnouncementsCache,
} from './announcements-cache'

const posts = [
  { userId: 1, id: 1, title: 'one', body: 'a' },
  { userId: 1, id: 2, title: 'two', body: 'b' },
]

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

afterEach(() => {
  resetAnnouncementsCache()
  vi.unstubAllGlobals()
})

describe('announcements cache', () => {
  it('fetches once for concurrent callers (shared in-flight promise)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)

    await Promise.all([loadAllAnnouncements(), loadAllAnnouncements()])

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('memoizes the result (no fetch on a later call)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)

    await loadAllAnnouncements()
    await loadAllAnnouncements()

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('re-fetches after a failure (does not cache rejections)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve(null),
      } as Response)
      .mockResolvedValueOnce(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)

    await expect(loadAllAnnouncements()).rejects.toMatchObject({ status: 500 })
    await expect(loadAllAnnouncements()).resolves.toHaveLength(2)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('exposes cached announcements by id after load, null before', async () => {
    expect(getCachedAnnouncement(1)).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))

    await loadAllAnnouncements()

    expect(getCachedAnnouncement(1)?.title).toBe('One')
    expect(getCachedAnnouncement(999)).toBeNull()
  })

  it('write-through caches a single fetched item for later lookups', () => {
    const item: Announcement = {
      id: 5,
      title: 'Deep Linked',
      body: 'b',
      category: 'Education',
      isUrgent: false,
    }
    expect(getCachedAnnouncement(5)).toBeNull()

    cacheAnnouncement(item)

    // A later visit to the same detail reuses it instead of re-fetching.
    expect(getCachedAnnouncement(5)).toEqual(item)
  })

  it('prefers the full list over a write-through entry for the same id', async () => {
    cacheAnnouncement({
      id: 1,
      title: 'Stale Single',
      body: 'x',
      category: 'Health',
      isUrgent: false,
    })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))

    await loadAllAnnouncements()

    // The authoritative list wins once it is loaded.
    expect(getCachedAnnouncement(1)?.title).toBe('One')
  })

  it('rejects an aborted caller without cancelling the shared fetch', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    const controller = new AbortController()

    const aborted = loadAllAnnouncements(controller.signal)
    controller.abort()

    await expect(aborted).rejects.toThrowError('Aborted')
    // The shared fetch still resolves and populates the cache for other callers.
    await expect(loadAllAnnouncements()).resolves.toHaveLength(2)
    expect(getCachedAnnouncement(2)?.title).toBe('Two')
  })
})
