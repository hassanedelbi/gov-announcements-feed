import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'gov-announcements:bookmarks'

function readStored(): ReadonlySet<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return new Set()
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return new Set()
    }
    return new Set(
      parsed.filter((value): value is number => typeof value === 'number'),
    )
  } catch {
    // Malformed JSON or unavailable storage: start empty rather than crash.
    return new Set()
  }
}

// The snapshot reference only changes on a real mutation, so useSyncExternalStore
// can compare it with Object.is and avoid redundant re-renders.
let ids: ReadonlySet<number> = readStored()
const listeners = new Set<() => void>()
let storageListenerBound = false

function emit(): void {
  for (const listener of listeners) {
    listener()
  }
}

function bindStorageListener(): void {
  if (
    storageListenerBound ||
    typeof globalThis.addEventListener !== 'function'
  ) {
    return
  }
  storageListenerBound = true
  globalThis.addEventListener('storage', (event) => {
    // React to our key changing, or to a full clear() (which fires key === null).
    if (event.key === STORAGE_KEY || event.key === null) {
      ids = readStored()
      emit()
    }
  })
}

function subscribe(listener: () => void): () => void {
  bindStorageListener()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): ReadonlySet<number> {
  return ids
}

export function toggleBookmark(id: number): void {
  // Build on a fresh read, not the in-memory snapshot, so a near-simultaneous
  // toggle in another tab is not clobbered before its storage event arrives.
  const next = new Set(readStored())
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  ids = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
  } catch {
    // Persistence failed (e.g. private mode / quota): keep the session state.
  }
  emit()
}

export function useBookmarkIds(): ReadonlySet<number> {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useIsBookmarked(id: number): boolean {
  return useBookmarkIds().has(id)
}

export function useBookmarkCount(): number {
  return useBookmarkIds().size
}

// Test seam: re-reads from storage and notifies, so tests can reset between runs.
export function resetBookmarks(): void {
  ids = readStored()
  emit()
}
