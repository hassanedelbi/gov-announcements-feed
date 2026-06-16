import { Link } from 'react-router'
import type { Announcement } from '../model/announcement'

export function AnnouncementCard({
  announcement,
}: {
  announcement: Announcement
}) {
  const { id, title, body, category, isUrgent } = announcement
  return (
    <article className="card">
      <div className="card__badges">
        <span className="badge">{category}</span>
        {isUrgent ? <span className="badge badge--urgent">Urgent</span> : null}
      </div>
      <h2 className="card__title">
        <Link to={`/announcements/${id}`}>{title}</Link>
      </h2>
      <p className="card__excerpt">{body}</p>
    </article>
  )
}
