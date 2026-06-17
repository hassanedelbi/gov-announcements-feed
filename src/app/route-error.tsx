import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { AlertIcon } from '@/shared/ui/icon'

export function RouteError() {
  const error = useRouteError()
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error occurred.'

  // Rendered inside the layout's <main>, so it degrades gracefully without
  // wiping the nav, footer, or skip link.
  return (
    <div className="empty-state empty-state--error" role="alert">
      <span className="empty-state__icon" aria-hidden="true">
        <AlertIcon size={26} />
      </span>
      <h1 className="empty-state__title">Something went wrong</h1>
      <p className="empty-state__text">{detail}</p>
      <div className="empty-state__action">
        <Link className="btn" to="/announcements">
          Back to announcements
        </Link>
      </div>
    </div>
  )
}
