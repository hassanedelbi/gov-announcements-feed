import { BookmarkIcon } from '@/shared/ui/icon'
import { toggleBookmark, useIsBookmarked } from '../model/bookmarks-store'

export function BookmarkButton({ id, title }: { id: number; title: string }) {
  const bookmarked = useIsBookmarked(id)
  return (
    <button
      type="button"
      className="bookmark-toggle"
      // Canonical toggle: a constant accessible name plus aria-pressed for the
      // on/off state (the changing fill mirrors it visually).
      aria-pressed={bookmarked}
      aria-label={`Bookmark: ${title}`}
      onClick={() => toggleBookmark(id)}
    >
      <BookmarkIcon filled={bookmarked} />
    </button>
  )
}
