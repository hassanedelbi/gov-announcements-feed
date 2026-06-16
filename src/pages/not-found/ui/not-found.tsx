import { Link } from 'react-router'

export function NotFound() {
  return (
    <section className="not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/announcements">Back to announcements</Link>
    </section>
  )
}
