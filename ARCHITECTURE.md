# Architecture

Depth behind the brief notes in the [README](./README.md).

## Folder structure (Feature-Sliced Design)

```
src/
  app/                application shell
    router.tsx          routing-only createBrowserRouter (no data loaders)
    root-layout.tsx     nav, main, footer, skip link, focus + scroll handling
    nav-bar.tsx         brand, links, live bookmark count, theme toggle
    route-error.tsx     router errorElement (graceful in-layout fallback)
  pages/              route-level composition
    feed/  announcement/  bookmarks/  not-found/
  features/
    bookmark/           model (useSyncExternalStore store) + ui (toggle button)
  entities/
    announcement/
      model/            Announcement type, mapPost, category/urgent rules,
                        filterAnnouncements, useAnnouncementFilters
      api/              session cache + get-announcement(s) fetchers
      ui/               card, card skeleton, filter controls
  shared/
    api/                fetch client (request) + typed HttpError
    config/             API base URL
    lib/                async, react (useDebouncedValue), seo, text, theme
    ui/                 icon, skeleton, empty-state, back-to-top
  index.css nav.css components.css card.css detail.css motion.css
  main.tsx
public/                 robots.txt, sitemap.xml, favicon.svg
docs/                   lighthouse.png
```

Dependencies point downward (`app -> pages -> features -> entities -> shared`).
The entity card stays feature-free by exposing an `action` slot that pages fill
with the bookmark button. No `widgets` layer, since nothing is reused across
pages. FSD here is a deliberate demonstration of how a larger codebase would be
structured; under tighter scope the single-function `shared/lib` segments would
collapse and a layer would drop. The data layer is the part that would stay.

## Data layer: a session cache, not a fetching library

`entities/announcement/api` fetches the list once and memoises it:

- Concurrent callers share one in-flight promise (dedupes StrictMode double
  effects and fast navigation).
- Failures are not cached, so Retry re-fetches.
- A per-caller `AbortSignal` cancels that caller's await via a `withSignal`
  wrapper, without cancelling the fetch shared by everyone else.
- A single post fetched on a cold deep link is written through the cache, so
  revisiting that detail reuses it. The full list takes precedence once loaded.

So feed to detail reuses data with no second request, a cold deep link fetches
one post, and `/bookmarks` loads the list once then filters.

## State

- **Filters in the URL.** Search and category live in the query string, so views
  are shareable and Back is an ordinary history pop that restores them. Rejected
  component state (would need manual save/restore on Back).
- **Bookmarks in a module store** via `useSyncExternalStore` (a stable `Set`
  snapshot, so no render loop), persisted to localStorage, tolerant of malformed
  or cleared storage, synced across tabs through the `storage` event. Writes
  re-read storage first so two tabs do not clobber each other.
- **No Redux / Zustand / Context, no router data loaders.** The cache gives the
  no-refetch win without the framework; loaders would still need the same cache
  plus router-wrapper test friction, and can abort the shared promise.

## Edge cases handled

- A component unmounting mid-fetch cancels only its own await; the shared request
  still resolves and caches for everyone else.
- A cold deep link to a non-existent id resolves to not-found with no wasted
  request once the full list is loaded.
- Back after a cold deep link goes to the feed (no in-app history to pop) instead
  of leaving the app; Back from within the app restores search and category.
- Malformed or cleared localStorage degrades to an empty bookmark set; a
  concurrent write in another tab is not clobbered, and a full clear re-syncs.
- The theme is applied before first paint, so there is no flash.
- A malformed API response fails into the error state via a handwritten `isPost`
  guard at the fetch boundary, instead of rendering garbage.

## SEO and crawlability

- `public/robots.txt` allows crawling and points to the sitemap.
- `public/sitemap.xml` lists the stable routes (`/announcements`, `/bookmarks`);
  the redirecting root and dynamic detail pages are left out. Linked from the
  footer as well.
- Per-route `<title>` via a small `useDocumentTitle` hook, plus a meta
  description and scheme-aware `theme-color` in `index.html`.
- `vercel.json` rewrites unknown paths to `index.html`, so deep links survive a
  hard refresh (real static files such as the sitemap are served as themselves).
- This is mechanical SEO, not server rendering.

## Accessibility and responsiveness

Semantic landmarks, a skip link, route-change focus to `<main>` (with
`preventScroll`, so `ScrollRestoration` keeps owning the scroll position), visible
`:focus-visible` rings, an `aria-pressed` bookmark toggle, `aria-current` on the
active nav item, and a polite, debounced live region for the result count.
Category badges pair colour with a label and urgent items add an icon plus a side
rail, so state never rests on colour alone. AA contrast holds in both themes and
`prefers-reduced-motion` is honoured throughout (Lighthouse 100 across the board).

Layout is a single fluid column; the nav reflows to two rows below ~544px,
headings shrink on narrow viewports, and on coarse-pointer devices the filter
chips and bookmark toggle grow to a 44px minimum target. Logical CSS properties
keep it ready for RTL.

## Interaction polish, all native

CSS skeletons shaped like the content; a `prefers-reduced-motion`-gated View
Transition that morphs the selected title into the detail heading; and a
back-to-top control that fades in on long pages. No animation library.

## Tooling

TypeScript strict (plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noImplicitOverride`). Biome for lint and format (pinned exact, warnings fail).
Steiger enforces the FSD boundaries (`npm run arch`). Vitest + React Testing
Library + jsdom for tests. CI runs check, build, test, and arch on the Node
version pinned in `.nvmrc`.
