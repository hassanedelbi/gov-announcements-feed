import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AnnouncementPage } from '@/pages/announcement'
import { BookmarksPage } from '@/pages/bookmarks'
import { FeedPage } from '@/pages/feed'
import { NotFound } from '@/pages/not-found'
import { RootLayout } from './root-layout'

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/announcements" replace={true} /> },
      { path: 'announcements', element: <FeedPage /> },
      { path: 'announcements/:id', element: <AnnouncementPage /> },
      { path: 'bookmarks', element: <BookmarksPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
