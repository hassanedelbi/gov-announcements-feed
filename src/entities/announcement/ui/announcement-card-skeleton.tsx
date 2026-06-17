import { Skeleton } from '@/shared/ui/skeleton'

// Placeholder shaped like AnnouncementCard: a badge, a title, two body lines.
export function AnnouncementCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <Skeleton width="5.5rem" height="1.25rem" />
      <Skeleton width="72%" height="1.3rem" />
      <Skeleton width="100%" height="0.85rem" />
      <Skeleton width="88%" height="0.85rem" />
    </div>
  )
}
