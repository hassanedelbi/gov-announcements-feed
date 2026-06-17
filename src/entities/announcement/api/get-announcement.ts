import { request } from '@/shared/api'
import { API_BASE_URL } from '@/shared/config'
import type { Announcement } from '../model/announcement'
import { isPost, mapPost } from '../model/map-post'

/** Fetches a single post by id and maps it onto an announcement. */
export async function fetchAnnouncement(
  id: number,
  signal?: AbortSignal,
): Promise<Announcement> {
  const data = await request<unknown>(`${API_BASE_URL}/posts/${id}`, signal)
  if (!isPost(data)) {
    throw new Error('Unexpected response: expected a post')
  }
  return mapPost(data)
}
