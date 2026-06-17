import { Link } from 'react-router'
import { useDocumentTitle } from '@/shared/lib/seo'

export function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="empty-state">
      <h1 className="empty-state__title">Page not found</h1>
      <p className="empty-state__text">
        The page you are looking for does not exist.
      </p>
      <div className="empty-state__action">
        <Link className="btn" to="/announcements">
          Back to announcements
        </Link>
      </div>
    </section>
  )
}
