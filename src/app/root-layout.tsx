import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { NavBar } from './nav-bar'

export function RootLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const isFirstRender = useRef(true)

  // On route change (not the initial load), move focus to the main region so
  // keyboard and screen-reader users land at the start of the new page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is an intentional re-run trigger, not read in the body.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    mainRef.current?.focus()
  }, [pathname])

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <NavBar />
      {/* biome-ignore lint/correctness/useUniqueElementIds: stable, known anchor target for the skip link */}
      <main ref={mainRef} tabIndex={-1} id="main-content" className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Government Announcements</p>
      </footer>
      <ScrollRestoration />
    </>
  )
}
