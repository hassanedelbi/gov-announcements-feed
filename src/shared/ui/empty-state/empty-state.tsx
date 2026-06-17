import type { ReactNode } from 'react'

// One styled surface for every "nothing here" / error case (no results, no
// bookmarks, not-found, route error), so they read consistently instead of as
// three different bare paragraphs.
export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'muted',
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  tone?: 'muted' | 'error'
}) {
  return (
    <div
      className={
        tone === 'error' ? 'empty-state empty-state--error' : 'empty-state'
      }
    >
      {icon ? (
        <span className="empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <p className="empty-state__title">{title}</p>
      {description ? <p className="empty-state__text">{description}</p> : null}
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  )
}
