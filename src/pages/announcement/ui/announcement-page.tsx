import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import {
  type Announcement,
  fetchAnnouncement,
  getCachedAnnouncement,
} from '@/entities/announcement'
import { BookmarkButton } from '@/features/bookmark'
import { HttpError } from '@/shared/api'
import { isAbortError } from '@/shared/lib/async'
import { useDocumentTitle } from '@/shared/lib/seo'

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
  return cached
    ? { status: 'ready', announcement: cached }
    : { status: 'loading' }
}

export function AnnouncementPage() {
  const params = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const id = Number(params.id)
  const isValidId = Number.isInteger(id) && id > 0

  const [state, setState] = useState<State>(() => resolveInitial(id, isValidId))
  const [retryToken, setRetryToken] = useState(0)

  useDocumentTitle(
    state.status === 'ready' ? state.announcement.title : 'Announcement',
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: retryToken is an intentional re-fetch trigger.
  useEffect(() => {
    // Invalid id or a warm cache resolve synchronously, no request.
    if (!isValidId || getCachedAnnouncement(id)) {
      setState(resolveInitial(id, isValidId))
      return
    }
    const controller = new AbortController()
    setState({ status: 'loading' })
    fetchAnnouncement(id, controller.signal)
      .then((announcement) => {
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
    if (location.key === 'default') {
      navigate('/announcements')
    } else {
      navigate(-1)
    }
  }

  return (
    <article className="detail">
      <button type="button" className="back" onClick={goBack}>
        Back
      </button>

      {state.status === 'loading' && (
        <>
          <h1 className="detail__title">Announcement</h1>
          <p className="status" role="status">
            Loading announcement...
          </p>
        </>
      )}

      {state.status === 'not-found' && (
        <div>
          <h1 className="detail__title">Announcement not found</h1>
          <p>No announcement exists for this address.</p>
        </div>
      )}

      {state.status === 'error' && (
        <>
          <h1 className="detail__title">Announcement</h1>
          <div className="status status--error" role="alert">
            <p>Could not load this announcement.</p>
            <button
              type="button"
              onClick={() => setRetryToken((token) => token + 1)}
            >
              Retry
            </button>
          </div>
        </>
      )}

      {state.status === 'ready' && (
        <>
          <div className="card__header">
            <div className="card__badges">
              <span className="badge">{state.announcement.category}</span>
              {state.announcement.isUrgent ? (
                <span className="badge badge--urgent">Urgent</span>
              ) : null}
            </div>
            <BookmarkButton
              id={state.announcement.id}
              title={state.announcement.title}
            />
          </div>
          <h1 className="detail__title">{state.announcement.title}</h1>
          <p className="detail__meta">Reference #{state.announcement.id}</p>
          <p className="detail__body">{state.announcement.body}</p>
        </>
      )}
    </article>
  )
}
