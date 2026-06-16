import { Outlet, ScrollRestoration } from 'react-router'
import { NavBar } from './nav-bar'

export function RootLayout() {
  return (
    <>
      <NavBar />
      <main className="app-main">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
