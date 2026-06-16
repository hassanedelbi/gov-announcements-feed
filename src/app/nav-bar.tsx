import { Link } from 'react-router'
import { ThemeToggle } from './theme-toggle'

export function NavBar() {
  return (
    <header className="app-header">
      <nav className="nav" aria-label="Primary">
        <Link to="/announcements" className="nav__brand">
          Government Announcements
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  )
}
