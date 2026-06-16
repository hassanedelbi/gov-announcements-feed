import { Link } from 'react-router'
import { useBookmarkCount } from '@/features/bookmark'
import { ThemeToggle } from './theme-toggle'

export function NavBar() {
  const bookmarkCount = useBookmarkCount()
  return (
    <header className="app-header">
      <nav className="nav" aria-label="Primary">
        <Link to="/announcements" className="nav__brand">
          Government Announcements
        </Link>
        <Link
          to="/bookmarks"
          className="nav__bookmarks"
          aria-label={`Bookmarks, ${bookmarkCount} saved`}
        >
          Bookmarks
          <span className="nav__badge">{bookmarkCount}</span>
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  )
}
