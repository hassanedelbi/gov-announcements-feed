import { Link, NavLink } from 'react-router'
import { useBookmarkCount } from '@/features/bookmark'
import { LandmarkIcon } from '@/shared/ui/icon'
import { ThemeToggle } from './theme-toggle'

export function NavBar() {
  const bookmarkCount = useBookmarkCount()
  return (
    <header className="app-header">
      <nav className="nav" aria-label="Primary">
        {/* Logo doubles as the home link to the announcements feed. */}
        <Link to="/announcements" className="nav__brand">
          <span className="nav__logo" aria-hidden="true">
            <LandmarkIcon size={18} />
          </span>
          GovAnnounce
        </Link>

        <div className="nav__links">
          <NavLink to="/announcements" className="nav__link">
            Announcements
          </NavLink>
          <NavLink
            to="/bookmarks"
            className="nav__link"
            aria-label={
              bookmarkCount === 1
                ? 'Bookmarks, 1 saved'
                : `Bookmarks, ${bookmarkCount} saved`
            }
          >
            Bookmarks
            {/* The count badge stays in the nav at all times; at zero it recedes
                to a quiet outline so it reads as intentional. Keyed on the count
                so it remounts and replays the pop on change. */}
            <span
              key={bookmarkCount}
              className={
                bookmarkCount > 0
                  ? 'nav__badge'
                  : 'nav__badge nav__badge--empty'
              }
            >
              {bookmarkCount}
            </span>
          </NavLink>
        </div>

        <ThemeToggle />
      </nav>
    </header>
  )
}
