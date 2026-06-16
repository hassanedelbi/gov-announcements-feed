import { request } from '@/shared/api'
import { API_BASE_URL } from '@/shared/config'
import type { Announcement } from '../model/announcement'
import type { Post } from '../model/map-post'
import { mapPost } from '../model/map-post'

/** Fetches a single post by id and maps it onto an announcement. */
export async function fetchAnnouncement(
  id: number,
  signal?: AbortSignal,
): Promise<Announcement> {
  const post = await request<Post>(`${API_BASE_URL}/posts/${id}`, signal)
  return mapPost(post)
}
