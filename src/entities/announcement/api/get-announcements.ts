import { request } from '@/shared/api'
import { API_BASE_URL } from '@/shared/config'
import type { Announcement } from '../model/announcement'
import { isPost, mapPost } from '../model/map-post'

/**
 * Fetches all posts and maps them onto announcements. Cancellation is handled
 * one level up by the cache's `withSignal` wrapper, so this takes no signal: a
 * single caller must not be able to abort the fetch shared by all of them.
 */
export async function fetchAnnouncements(): Promise<Announcement[]> {
  const data = await request<unknown>(`${API_BASE_URL}/posts`)
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response: expected an array of posts')
  }
  if (!data.every(isPost)) {
    throw new Error('Unexpected response: a post is malformed')
  }
  return data.map(mapPost)
}
