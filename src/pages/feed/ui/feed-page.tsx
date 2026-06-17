import { useEffect, useMemo, useState } from 'react'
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
import { BookmarkButton } from '@/features/bookmark'
import { isAbortError } from '@/shared/lib/async'
import { useDebouncedValue } from '@/shared/lib/react'
import { useDocumentTitle } from '@/shared/lib/seo'
import { EmptyState } from '@/shared/ui/empty-state'
import { AlertIcon, MegaphoneIcon } from '@/shared/ui/icon'

type Status = 'loading' | 'error' | 'ready'

// Stable keys for the loading placeholders (no index keys).
const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e']

export function FeedPage() {
  useDocumentTitle()
  const [status, setStatus] = useState<Status>(() =>
    getCachedAnnouncements() ? 'ready' : 'loading',
  )
  const [items, setItems] = useState<Announcement[]>(
    () => getCachedAnnouncements() ?? [],
  )
  const [retryToken, setRetryToken] = useState(0)
  const { query, category, setQuery, setCategory } = useAnnouncementFilters()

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

  const filtered = useMemo(
    () => filterAnnouncements(items, query, category),
    [items, query, category],
  )

  const urgentCount = filtered.filter(
    (announcement) => announcement.isUrgent,
  ).length

  const countLabel =
    (filtered.length === 1 ? '1 result' : `${filtered.length} results`) +
    (urgentCount > 0 ? ` · ${urgentCount} urgent` : '')
  // The visible count updates live; the spoken announcement is debounced so a
  // screen reader hears the final tally once typing settles, not per keystroke.
  // "Showing" keeps the announcement text distinct from the visible count.
  const announced = useDebouncedValue(
    status === 'ready' ? `Showing ${countLabel.replace(' · ', ', ')}` : '',
    400,
  )

  return (
    <section className="feed">
      <div className="feed__head">
        <h1 className="feed__heading">
          <MegaphoneIcon size={22} />
          Announcements
        </h1>
        {status === 'ready' && (
          <p className="feed__count" aria-hidden="true">
            {countLabel}
          </p>
        )}
      </div>

      {status === 'loading' && (
        <div role="status" aria-live="polite">
          <span className="visually-hidden">Loading announcements...</span>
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

      {status === 'ready' && (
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
              icon={<MegaphoneIcon size={28} />}
              title="No announcements match your filters"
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
      )}
    </section>
  )
}
