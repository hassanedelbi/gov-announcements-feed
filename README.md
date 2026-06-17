# Government Announcements Feed

A client-side React SPA to browse, search, bookmark, and read government
announcements. React + React Router + TypeScript, bundled by Vite.

- Live demo: https://gov-announcements-feed.vercel.app
- Repository: https://github.com/hassanedelbi/gov-announcements-feed

## Run

Requires Node `22.12+` (developed on 24; see `.nvmrc`).

```sh
npm install
npm start          # dev server at http://localhost:5173
```

Other scripts: `npm run build` (type-check + production build), `npm run preview`,
`npm test`, `npm run check` (Biome lint/format, warnings fail), `npm run arch`
(Steiger architecture check). CI runs check, build, test, and arch on a Node 22/24
matrix.

## Scope

Three routes (`/announcements`, `/announcements/:id`, `/bookmarks`). The
Feature-Sliced Design layering, Steiger, and strict Biome are a deliberate
demonstration of how I structure a larger codebase, not what an app this size
strictly needs. Under tighter scope I would collapse the single-function
`shared/lib` segments and drop a layer; the data layer below is the part I would
keep unchanged.

## Data

Each post from `https://jsonplaceholder.typicode.com/posts` maps to an
`Announcement`: `id` kept, `title` title-cased, `body` kept, `category` from
`id % 4` (Health / Transport / Education / Infrastructure), `isUrgent` when
`id % 7 === 0`. A small handwritten `isPost` guard checks the shape at the fetch
boundary, so a malformed response fails into the error state instead of rendering
garbage.

## Architecture

**Layers** (`src/`): `app` (router, layout, nav, theme), `pages` (feed,
announcement, bookmarks, not-found), `entities/announcement` (type, mapping,
session cache, card), `features/bookmark` (store + toggle), `shared` (fetch client,
config, lib, icons). No `widgets` layer, since nothing is reused across pages. The
entity card stays feature-free by exposing an `action` slot that pages fill with
the bookmark button, so the dependency points downward.

**Data: a session cache, not a fetching library.** `entities/announcement/api`
fetches the list once and memoises it: concurrent callers share one in-flight
promise (dedupes StrictMode and fast navigation), failures are not cached (Retry
works), and a per-caller `AbortSignal` cancels that caller's await without killing
the shared fetch. So feed to detail reuses data with no second request, a cold deep
link fetches the single post, and `/bookmarks` loads then filters.

**Filter state in the URL.** Search and category live in the query string, so views
are shareable and Back is an ordinary history pop that restores them.

**Bookmarks.** A module store via `useSyncExternalStore` (a stable `Set` snapshot,
so no render loop), persisted to localStorage and tolerant of malformed or cleared
storage, synced across tabs through the `storage` event. Writes re-read storage
first so two tabs do not clobber each other.

**Theming and accessibility.** `light-dark()` over design tokens with a `data-theme`
override. Visible `:focus-visible`, a skip link, route-change focus to `<main>`,
`aria-current` on the active nav item, AA-contrast text, and a polite live region
for the result count. Lighthouse scores 100 for Accessibility, Best Practices, and
SEO on the production build.

## Trade-offs

- **No schema library.** The `isPost` boundary guard covers the known shape; a
  validator like Zod would be a runtime dependency for little extra gain here.
- **Session cache, no revalidation.** The list is treated as immutable for the
  session; a reload re-fetches.
- **Theme flash.** A saved theme that differs from the OS preference flashes briefly
  before the effect applies; a blocking inline script would remove it.
- **`light-dark()`** needs a 2024-baseline browser.
- **SEO is mechanical** (meta description, `robots.txt`, crawlable links, per-route
  titles), not server-rendered.
- **RTL-ready, not localized.** Logical properties throughout; content is English
  placeholder with no i18n layer.

## Tests

69 tests (Vitest + React Testing Library + jsdom): the data mapping and guard, cache
semantics including abort-without-cancel, every page state, the bookmark store
(malformed storage and cross-tab sync), Back restoring both search and category,
route-change focus, and the error boundary.
