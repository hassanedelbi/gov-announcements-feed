import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import {
  type Announcement,
  AnnouncementCard,
  CATEGORIES,
  getCachedAnnouncements,
  loadAllAnnouncements,
} from '@/entities/announcement'
import { BookmarkButton } from '@/features/bookmark'
import { isAbortError } from '@/shared/lib/async'
import { useDocumentTitle } from '@/shared/lib/seo'

type Status = 'loading' | 'error' | 'ready'

const FILTERS = ['All', ...CATEGORIES] as const

export function FeedPage() {
  useDocumentTitle()
  const [status, setStatus] = useState<Status>(() =>
    getCachedAnnouncements() ? 'ready' : 'loading',
  )
  const [items, setItems] = useState<Announcement[]>(
    () => getCachedAnnouncements() ?? [],
  )
  const [retryToken, setRetryToken] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const categoryParam = searchParams.get('category') ?? 'All'
  // Clamp an unknown ?category= (e.g. a hand-edited URL) back to 'All'.
  const activeCategory = (FILTERS as readonly string[]).includes(categoryParam)
    ? categoryParam
    : 'All'

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryToken is an intentional re-fetch trigger.
  useEffect(() => {
    // Warm cache: render from the seed, no refetch or loading flash.
    if (getCachedAnnouncements()) {
      return
    }
    const controller = new AbortController()
    setStatus('loading')
    loadAllAnnouncements(controller.signal)
      .then((list) => {
        setItems(list)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        // A cancelled request (unmount / Retry) must not surface as an error.
        if (!isAbortError(error)) {
          setStatus('error')
        }
      })
    return () => controller.abort()
  }, [retryToken])

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return items.filter((announcement) => {
      const matchesQuery =
        normalizedQuery === '' ||
        announcement.title.toLowerCase().includes(normalizedQuery)
      const matchesCategory =
        activeCategory === 'All' || announcement.category === activeCategory
      return matchesQuery && matchesCategory
    })
  }, [items, query, activeCategory])

  const urgentCount = filtered.filter(
    (announcement) => announcement.isUrgent,
  ).length

  const updateParam = (key: string, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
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

  return (
    <section className="feed">
      <h1 className="feed__heading">Announcements</h1>

      {status === 'loading' && (
        <p className="status" role="status">
          Loading announcements...
        </p>
      )}

      {status === 'error' && (
        <div className="status status--error" role="alert">
          <p>Could not load announcements.</p>
          <button
            type="button"
            onClick={() => setRetryToken((token) => token + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className="feed__controls">
            <input
              type="search"
              className="feed__search"
              placeholder="Search by title"
              aria-label="Search announcements by title"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
            />
            <fieldset className="feed__filters">
              <legend className="visually-hidden">Filter by category</legend>
              {FILTERS.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="chip"
                  aria-pressed={activeCategory === category}
                  onClick={() => updateParam('category', category)}
                >
                  {category}
                </button>
              ))}
            </fieldset>
          </div>

          <p className="feed__count" role="status">
            {filtered.length === 1
              ? '1 announcement'
              : `${filtered.length} announcements`}
            {urgentCount > 0 ? ` · ${urgentCount} urgent` : ''}
          </p>

          {filtered.length === 0 ? (
            <p className="status">No announcements match your filters.</p>
          ) : (
            <ul className="feed__list">
              {filtered.map((announcement) => (
                <li key={announcement.id}>
                  <AnnouncementCard
                    announcement={announcement}
                    action={
                      <BookmarkButton
                        id={announcement.id}
                        title={announcement.title}
                      />
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
