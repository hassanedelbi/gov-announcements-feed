import type { Announcement } from '../model/announcement'
import { fetchAnnouncements } from './get-announcements'

// Module-scoped: lives for the SPA session. The list is immutable for this app.
let cache: Announcement[] | null = null
let inFlight: Promise<Announcement[]> | null = null

// Single items fetched on their own (a cold deep-link to /announcements/:id
// before the list loads). Memoising them here means revisiting that detail, or
// returning to it, reuses the item instead of re-fetching /posts/:id.
const byId = new Map<number, Announcement>()

/**
 * Races a shared promise against a caller's abort signal: the caller's await
 * rejects with an AbortError on abort, but the shared fetch is NOT cancelled
 * (other callers, e.g. a remounted feed, still get the result).
 */
function withSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) {
    return promise
  }
  if (signal.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'))
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise
      .then(resolve, reject)
      .finally(() => signal.removeEventListener('abort', onAbort))
  })
}

/**
 * Loads all announcements once and memoizes them. Concurrent callers share one
 * in-flight request; later callers get the cached array. Failures are not
 * cached, so Retry can re-fetch.
 */
export function loadAllAnnouncements(
  signal?: AbortSignal,
): Promise<Announcement[]> {
  if (cache) {
    return withSignal(Promise.resolve(cache), signal)
  }
  if (!inFlight) {
    inFlight = fetchAnnouncements()
      .then((list) => {
        cache = list
        return list
      })
      .finally(() => {
        inFlight = null
      })
  }
  return withSignal(inFlight, signal)
}

/** Synchronous access to the cached list; null if not loaded yet. */
export function getCachedAnnouncements(): Announcement[] | null {
  return cache
}

/**
 * Synchronous lookup, preferring the full list (authoritative) and falling back
 * to a single item fetched via a cold deep-link. Null if neither holds the id.
 */
export function getCachedAnnouncement(id: number): Announcement | null {
  return (
    cache?.find((announcement) => announcement.id === id) ??
    byId.get(id) ??
    null
  )
}

/** Write-through for a single fetched item, so a later visit can skip the fetch. */
export function cacheAnnouncement(announcement: Announcement): void {
  byId.set(announcement.id, announcement)
}

/** Test seam: clears module state between tests. */
export function resetAnnouncementsCache(): void {
  cache = null
  inFlight = null
  byId.clear()
}
