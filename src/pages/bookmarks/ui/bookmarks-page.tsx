import { useEffect, useMemo, useState } from 'react'
import {
  type Announcement,
  AnnouncementCard,
  getCachedAnnouncements,
  loadAllAnnouncements,
} from '@/entities/announcement'
import { BookmarkButton, useBookmarkIds } from '@/features/bookmark'
import { isAbortError } from '@/shared/lib/async'
import { useDocumentTitle } from '@/shared/lib/seo'

type Status = 'loading' | 'error' | 'ready'

export function BookmarksPage() {
  const [status, setStatus] = useState<Status>(() =>
    getCachedAnnouncements() ? 'ready' : 'loading',
  )
  const [items, setItems] = useState<Announcement[]>(
    () => getCachedAnnouncements() ?? [],
  )
  const [retryToken, setRetryToken] = useState(0)
  const bookmarkIds = useBookmarkIds()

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

  const bookmarked = useMemo(
    () => items.filter((announcement) => bookmarkIds.has(announcement.id)),
    [items, bookmarkIds],
  )

  return (
    <section className="feed">
      <h1 className="feed__heading">Bookmarks</h1>

      {status === 'loading' && (
        <p className="status" role="status">
          Loading bookmarks...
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

      {status === 'ready' &&
        (bookmarked.length === 0 ? (
          <p className="status">No bookmarks yet.</p>
        ) : (
          <ul className="feed__list">
            {bookmarked.map((announcement) => (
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
        ))}
    </section>
  )
}
