import type { CSSProperties, ReactNode } from 'react'
import { Link, useViewTransitionState } from 'react-router'
import { AlertIcon } from '@/shared/ui/icon'
import type { Announcement } from '../model/announcement'

export function AnnouncementCard({
  announcement,
  action,
}: {
  announcement: Announcement
  action?: ReactNode
}) {
  const { id, title, body, category, isUrgent } = announcement
  const to = `/announcements/${id}`

  // Name only the row being navigated to or from, so its title is the single
  // element that morphs into (and back from) the detail heading. Naming every
  // row would clash (a transition name must be unique per snapshot). Pin the
  // colour to the heading colour during the morph: otherwise a title clicked
  // mid-hover is snapshotted in the accent red and that red ghost scales over
  // the (charcoal) destination heading.
  const isTransitioning = useViewTransitionState(to)
  const titleStyle: CSSProperties | undefined = isTransitioning
    ? {
        viewTransitionName: 'announcement-title',
        color: 'var(--color-primary)',
      }
    : undefined

  return (
    <article className={isUrgent ? 'card card--urgent' : 'card'}>
      <div className="card__header">
        <div className="card__badges">
          <span className={`badge badge--${category.toLowerCase()}`}>
            {category}
          </span>
          {isUrgent ? (
            <span className="badge badge--urgent">
              <AlertIcon size={12} />
              Urgent
            </span>
          ) : null}
        </div>
        {action ? <div className="card__action">{action}</div> : null}
      </div>
      <h2 className="card__title">
        <Link to={to} viewTransition={true} style={titleStyle}>
          {title}
        </Link>
      </h2>
      <p className="card__excerpt">{body}</p>
    </article>
  )
}
