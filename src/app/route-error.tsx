import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

export function RouteError() {
  const error = useRouteError()
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error occurred.'

  return (
    <main className="app-main">
      <h1>Something went wrong</h1>
      <p className="status">{detail}</p>
      <Link to="/announcements">Back to announcements</Link>
    </main>
  )
}
