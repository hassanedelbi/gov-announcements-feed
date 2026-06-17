import { Link } from 'react-router'
import { useDocumentTitle } from '@/shared/lib/seo'

export function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="not-found">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/announcements">Back to announcements</Link>
    </section>
  )
}
