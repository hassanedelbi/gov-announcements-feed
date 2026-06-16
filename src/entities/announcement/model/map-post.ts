import { titleCase } from '@/shared/lib/text'
import type { Announcement, Category } from './announcement'

/** Raw post shape returned by the source API. */
export interface Post {
  userId: number
  id: number
  title: string
  body: string
}

/** Category derived from the post id (id % 4). */
export function categoryFromId(id: number): Category {
  switch (id % 4) {
    case 0:
      return 'Health'
    case 1:
      return 'Transport'
    case 2:
      return 'Education'
    default:
      return 'Infrastructure'
  }
}

/** A post is urgent when its id is divisible by 7. */
export function isUrgentFromId(id: number): boolean {
  return id % 7 === 0
}

/** Maps a raw API post onto a domain Announcement. */
export function mapPost(post: Post): Announcement {
  return {
    id: post.id,
    title: titleCase(post.title),
    body: post.body,
    category: categoryFromId(post.id),
    isUrgent: isUrgentFromId(post.id),
  }
}
