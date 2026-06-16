import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Announcement } from '../model/announcement'

export function AnnouncementCard({
  announcement,
  action,
}: {
  announcement: Announcement
  action?: ReactNode
}) {
  const { id, title, body, category, isUrgent } = announcement
  return (
    <article className="card">
      <div className="card__header">
        <div className="card__badges">
          <span className="badge">{category}</span>
          {isUrgent ? (
            <span className="badge badge--urgent">Urgent</span>
          ) : null}
        </div>
        {action ? <div className="card__action">{action}</div> : null}
      </div>
      <h2 className="card__title">
        <Link to={`/announcements/${id}`}>{title}</Link>
      </h2>
      <p className="card__excerpt">{body}</p>
    </article>
  )
}
