import { request } from '@/shared/api'
import { API_BASE_URL } from '@/shared/config'
import type { Announcement } from '../model/announcement'
import type { Post } from '../model/map-post'
import { mapPost } from '../model/map-post'

/** Fetches all posts and maps them onto announcements. */
export async function fetchAnnouncements(
  signal?: AbortSignal,
): Promise<Announcement[]> {
  const posts = await request<Post[]>(`${API_BASE_URL}/posts`, signal)
  return posts.map(mapPost)
}
