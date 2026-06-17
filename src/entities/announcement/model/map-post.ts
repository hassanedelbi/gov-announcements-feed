import { titleCase } from '@/shared/lib/text'
import type { Announcement, Category } from './announcement'

/** Raw post shape returned by the source API. */
export interface Post {
  userId: number
  id: number
  title: string
  body: string
}

/** Type guard for the fields we consume, so a malformed response fails loudly. */
export function isPost(value: unknown): value is Post {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const post = value as Record<string, unknown>
  return (
    typeof post.id === 'number' &&
    typeof post.title === 'string' &&
    typeof post.body === 'string'
  )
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
