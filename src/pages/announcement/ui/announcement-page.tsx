import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import {
  type Announcement,
  cacheAnnouncement,
  fetchAnnouncement,
  getCachedAnnouncement,
  getCachedAnnouncements,
} from '@/entities/announcement'
import { BookmarkButton } from '@/features/bookmark'
import { HttpError } from '@/shared/api'
import { isAbortError } from '@/shared/lib/async'
import { useDocumentTitle } from '@/shared/lib/seo'
import { AlertIcon, ArrowLeftIcon } from '@/shared/ui/icon'
import { Skeleton } from '@/shared/ui/skeleton'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; announcement: Announcement }

function resolveInitial(id: number, isValidId: boolean): State {
  if (!isValidId) {
    return { status: 'not-found' }
  }
  const cached = getCachedAnnouncement(id)
  if (cached) {
    return { status: 'ready', announcement: cached }
  }
  // The full list is loaded but this id is not in it, so it does not exist:
  // resolve to not-found without a wasted /posts/:id request.
  if (getCachedAnnouncements()) {
    return { status: 'not-found' }
  }
  return { status: 'loading' }
}

function documentTitleFor(state: State): string {
  if (state.status === 'ready') {
    return state.announcement.title
  }
  if (state.status === 'not-found') {
    return 'Announcement not found'
  }
  if (state.status === 'error') {
    return 'Could not load announcement'
  }
  return 'Announcement'
}

export function AnnouncementPage() {
  const params = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const id = Number(params.id)
  // Require a canonical positive integer: String(id) === params.id rejects
  // "1e3", "007", and "7.0" (which Number() would coerce) so a malformed URL
  // resolves to not-found without a wasted fetch.
  const isValidId = Number.isInteger(id) && id > 0 && String(id) === params.id

  const [state, setState] = useState<State>(() => resolveInitial(id, isValidId))
  const [retryToken, setRetryToken] = useState(0)

  useDocumentTitle(documentTitleFor(state))

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryToken is an intentional re-fetch trigger.
  useEffect(() => {
    // Invalid id, a cache hit, or a complete cached list all resolve
    // synchronously; only a genuine cold deep-link reaches the fetch.
    if (!isValidId || getCachedAnnouncement(id) || getCachedAnnouncements()) {
      setState(resolveInitial(id, isValidId))
      return
    }
    const controller = new AbortController()
    setState({ status: 'loading' })
    fetchAnnouncement(id, controller.signal)
      .then((announcement) => {
        // Write-through: a later visit to this detail reuses it, no refetch.
        cacheAnnouncement(announcement)
        setState({ status: 'ready', announcement })
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) {
          return
        }
        setState(
          error instanceof HttpError && error.status === 404
            ? { status: 'not-found' }
            : { status: 'error' },
        )
      })
    return () => controller.abort()
  }, [id, isValidId, retryToken])

  function goBack() {
    // Coming from the feed restores its ?q=&category= via history; a direct
    // deep-link has no in-app history, so go to the feed instead of leaving.
    // The in-app case is a history pop (navigate(-1)), which carries no
    // navigate options, so the title morph is forward-only by design.
    if (location.key === 'default') {
      navigate('/announcements')
    } else {
      navigate(-1)
    }
  }

  return (
    <article className="detail">
      <button type="button" className="back" onClick={goBack}>
        <span className="back__arrow">
          <ArrowLeftIcon size={16} />
        </span>
        Back
      </button>

      {state.status === 'loading' && (
        <div role="status" aria-live="polite">
          <span className="visually-hidden">Loading announcement...</span>
          <div className="skeleton-stack" aria-hidden="true">
            <Skeleton width="5.5rem" height="1.4rem" />
            <Skeleton width="85%" height="2.2rem" />
            <Skeleton width="45%" height="1rem" />
            <Skeleton width="100%" height="0.95rem" />
            <Skeleton width="100%" height="0.95rem" />
            <Skeleton width="92%" height="0.95rem" />
            <Skeleton width="60%" height="0.95rem" />
          </div>
        </div>
      )}

      {state.status === 'not-found' && (
        <div className="empty-state">
          <h1 className="empty-state__title">Announcement not found</h1>
          <p className="empty-state__text">
            No announcement exists for this address.
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <div className="empty-state empty-state--error" role="alert">
          <span className="empty-state__icon" aria-hidden="true">
            <AlertIcon size={26} />
          </span>
          <h1 className="empty-state__title">
            Could not load this announcement
          </h1>
          <p className="empty-state__text">
            Something went wrong reaching the service.
          </p>
          <div className="empty-state__action">
            <button
              type="button"
              className="btn"
              onClick={() => setRetryToken((token) => token + 1)}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <div className="card__header">
            <div className="card__badges">
              <span
                className={`badge badge--${state.announcement.category.toLowerCase()}`}
              >
                {state.announcement.category}
              </span>
              {state.announcement.isUrgent ? (
                <span className="badge badge--urgent">
                  <AlertIcon size={12} />
                  Urgent
                </span>
              ) : null}
            </div>
            <BookmarkButton
              id={state.announcement.id}
              title={state.announcement.title}
            />
          </div>
          <h1
            className="detail__title"
            style={{ viewTransitionName: 'announcement-title' }}
          >
            {state.announcement.title}
          </h1>
          {/* Category and urgency are shown by the badges above, so the meta
              line carries only the reference (the one field not shown elsewhere). */}
          <p className="detail__meta">Reference #{state.announcement.id}</p>
          <p className="detail__body">{state.announcement.body}</p>
        </>
      )}
    </article>
  )
}
