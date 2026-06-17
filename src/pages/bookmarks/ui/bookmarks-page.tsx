import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  type Announcement,
  AnnouncementCard,
  AnnouncementCardSkeleton,
  AnnouncementFilters,
  filterAnnouncements,
  getCachedAnnouncements,
  loadAllAnnouncements,
  useAnnouncementFilters,
} from '@/entities/announcement'
import { BookmarkButton, useBookmarkIds } from '@/features/bookmark'
import { isAbortError } from '@/shared/lib/async'
import { useDebouncedValue } from '@/shared/lib/react'
import { useDocumentTitle } from '@/shared/lib/seo'
import { EmptyState } from '@/shared/ui/empty-state'
import { AlertIcon, BookmarkIcon } from '@/shared/ui/icon'

type Status = 'loading' | 'error' | 'ready'

const SKELETON_KEYS = ['a', 'b', 'c']

export function BookmarksPage() {
  const [status, setStatus] = useState<Status>(() =>
    getCachedAnnouncements() ? 'ready' : 'loading',
  )
  const [items, setItems] = useState<Announcement[]>(
    () => getCachedAnnouncements() ?? [],
  )
  const [retryToken, setRetryToken] = useState(0)
  const bookmarkIds = useBookmarkIds()
  const { query, category, setQuery, setCategory } = useAnnouncementFilters()

  useDocumentTitle('Bookmarks')

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryToken is an intentional re-fetch trigger.
  useEffect(() => {
    // A direct deep-link to /bookmarks has the ids but no data yet: load it,
    // then filter. A warm cache renders from the seed with no refetch.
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
        if (!isAbortError(error)) {
          setStatus('error')
        }
      })
    return () => controller.abort()
  }, [retryToken])

  const bookmarked = useMemo(() => {
    const byId = new Map(
      items.map((announcement): [number, Announcement] => [
        announcement.id,
        announcement,
      ]),
    )
    // Newest-first: the bookmark Set preserves insertion order.
    return [...bookmarkIds]
      .reverse()
      .map((id) => byId.get(id))
      .filter(
        (announcement): announcement is Announcement =>
          announcement !== undefined,
      )
  }, [items, bookmarkIds])

  // Same search + category as the feed, applied to the saved subset.
  const filtered = useMemo(
    () => filterAnnouncements(bookmarked, query, category),
    [bookmarked, query, category],
  )

  const urgentCount = filtered.filter(
    (announcement) => announcement.isUrgent,
  ).length

  const countLabel =
    `${filtered.length} saved` +
    (urgentCount > 0 ? ` · ${urgentCount} urgent` : '')
  // Debounced announcement (see the feed page): the visible count stays live.
  const announced = useDebouncedValue(
    status === 'ready' && bookmarked.length > 0
      ? `Showing ${countLabel.replace(' · ', ', ')}`
      : '',
    400,
  )

  return (
    <section className="feed">
      <div className="feed__head">
        <h1 className="feed__heading">
          <BookmarkIcon size={22} />
          Bookmarks
        </h1>
        {status === 'ready' && bookmarked.length > 0 && (
          <p className="feed__count" aria-hidden="true">
            {countLabel}
          </p>
        )}
      </div>

      {status === 'loading' && (
        <div role="status" aria-live="polite">
          <span className="visually-hidden">Loading bookmarks...</span>
          <ul className="feed__list" aria-hidden="true">
            {SKELETON_KEYS.map((key) => (
              <li key={key}>
                <AnnouncementCardSkeleton />
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === 'error' && (
        <div role="alert">
          <EmptyState
            tone="error"
            icon={<AlertIcon size={26} />}
            title="Could not load announcements"
            description="Something went wrong reaching the service."
            action={
              <button
                type="button"
                className="btn"
                onClick={() => setRetryToken((token) => token + 1)}
              >
                Retry
              </button>
            }
          />
        </div>
      )}

      {status === 'ready' &&
        (bookmarked.length === 0 ? (
          <EmptyState
            icon={<BookmarkIcon size={28} />}
            title="No bookmarks yet"
            description="Save announcements from the feed to find them here later."
            action={
              <Link className="btn" to="/announcements">
                Browse announcements
              </Link>
            }
          />
        ) : (
          <>
            <p className="visually-hidden" role="status" aria-live="polite">
              {announced}
            </p>

            <AnnouncementFilters
              query={query}
              category={category}
              onQueryChange={setQuery}
              onCategoryChange={setCategory}
            />

            {filtered.length === 0 ? (
              <EmptyState
                icon={<BookmarkIcon size={28} />}
                title="No bookmarks match your filters"
                description="Try a different search term or category."
                action={
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setQuery('')
                      setCategory('All')
                    }}
                  >
                    Clear filters
                  </button>
                }
              />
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
        ))}
    </section>
  )
}
