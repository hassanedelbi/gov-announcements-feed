# Government Announcements Feed

GovAnnounce is a client-side React SPA to browse, search, bookmark, and read
government announcements. React + React Router + TypeScript, bundled by Vite.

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
(Steiger architecture check). CI runs check, build, test, and arch on the Node
version pinned in `.nvmrc`.

## Key decisions

The brief weighs judgment and edge cases over feature count, so the choices below
matter more than the surface. Each is the smallest tool that covers its job
without a runtime dependency.

| Area | Chosen | Rejected | Why |
|------|--------|----------|-----|
| Client state | Module cache + URL params + localStorage | Redux / Zustand / Context | Every piece of state has a natural home, so a global store would be ceremony. |
| Data layer | A session cache with a `withSignal` wrapper | React Router data loaders | The no-refetch win comes from the cache, not the router; loaders add test friction and can abort the promise shared by all callers. |
| Filter state | The URL query string | Component state | Searches become shareable and Back restores them as an ordinary history pop. |
| Response safety | A handwritten `isPost` guard | Zod / a schema library | One known shape, validated at the fetch boundary, with no added dependency. |
| Structure | Feature-Sliced Design | A flat `src/` | A deliberate demonstration of how I structure a larger codebase (see Scope). |
| Styling | Plain CSS with `light-dark()` tokens | CSS-in-JS / a UI kit | Tokens map to the brand palette and ship zero runtime; component kits are also out of scope. |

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

```
app        router, layout, nav, theme toggle, error boundary, global styles
pages      feed, announcement, bookmarks, not-found
features   bookmark (store + toggle)
entities   announcement (type, mapPost, session cache, card, filters)
shared     api (fetch client), config, lib, ui (icons, skeleton, empty state)
```

Data flows one direction:

```
fetch /posts  ->  isPost guard  ->  mapPost  ->  module cache  ->  pages
```

No `widgets` layer, since nothing is reused across pages. The entity card stays
feature-free by exposing an `action` slot that pages fill with the bookmark
button, so the dependency points downward.

**Data: a session cache, not a fetching library.** `entities/announcement/api`
fetches the list once and memoises it: concurrent callers share one in-flight
promise (dedupes StrictMode and fast navigation), failures are not cached (Retry
works), and a per-caller `AbortSignal` cancels that caller's await without killing
the shared fetch. Feed to detail reuses data with no second request, a cold deep
link fetches the single post and writes it through the cache, and `/bookmarks`
loads then filters.

**Filter state in the URL.** Search and category live in the query string, so views
are shareable and Back is an ordinary history pop that restores them. The visible
result count updates live; the screen-reader announcement is debounced so it is
not read on every keystroke.

**Bookmarks.** A module store via `useSyncExternalStore` (a stable `Set` snapshot,
so no render loop), persisted to localStorage and tolerant of malformed or cleared
storage, synced across tabs through the `storage` event. Writes re-read storage
first so two tabs do not clobber each other.

**Interaction polish, all native.** Loading uses CSS skeletons shaped like the
content. Feed to detail runs a View Transition that morphs the selected title into
the heading; it is cheap, library-free, and gated on `prefers-reduced-motion`, so
it costs nothing when motion is off. On navigation, `<ScrollRestoration>` owns the
scroll position while focus moves to `<main>` for keyboard and screen-reader users
(the two do not fight, since focus uses `preventScroll`). A back-to-top control
fades in on long pages.

## Edge cases handled

- A component unmounting mid-fetch cancels only its own await; the shared request
  still resolves and caches for everyone else.
- A cold deep link to a non-existent id resolves to not-found with no wasted
  request once the full list is loaded.
- Back after a cold deep link goes to the feed (there is no in-app history to pop)
  instead of leaving the app; Back from within the app restores search + category.
- A single fetched detail is written through to the cache, so revisiting it does
  not refetch.
- Malformed or cleared localStorage degrades to an empty bookmark set; a
  concurrent write in another tab is not clobbered, and a full clear re-syncs.
- The theme is applied before first paint, so there is no flash.
- A malformed API response fails into the error state via the `isPost` guard.

## Accessibility and responsiveness

Semantic landmarks, a skip link, route-change focus to `<main>`, visible
`:focus-visible` rings, an `aria-pressed` bookmark toggle, `aria-current` on the
active nav item, a polite (debounced) live region for the result count, AA-contrast
text in both themes, and `prefers-reduced-motion` honoured throughout. Category
badges carry colour plus a label, and urgent items add an icon and a side rail, so
state never rests on colour alone. Lighthouse scores 100 for Accessibility, Best
Practices, and SEO on the production build.

Mobile and touch: a single-column fluid layout, a nav that reflows to two rows
below roughly 544px, headings that shrink on narrow viewports, and a back-to-top
control that clears the last line of content. On coarse-pointer (touch) devices the
category chips and the bookmark toggle grow to a 44px minimum target. A
`theme-color` meta tints the mobile browser chrome per colour scheme, and the app
uses logical CSS properties so the layout is ready for RTL.

## Trade-offs

- **No runtime schema validation.** The `isPost` boundary guard covers the known
  shape; a full validator would add a runtime dependency for little gain here.
- **Session cache, no revalidation.** The list is treated as immutable for the
  session; a reload re-fetches. The cache is the single seam where revalidation
  would slot in if the data became mutable.
- **`light-dark()`** needs a 2024-baseline browser.
- **SEO is mechanical** (meta description, per-route titles, crawlable links, and a
  `robots.txt` that points to a `sitemap.xml`), not server-rendered. The sitemap lists
  only the stable routes; the redirecting root and the dynamic detail pages are left out.
- **RTL-ready, not localized.** Logical properties throughout; the content is
  English placeholder data.

## What I would do next

- Add revalidation at the cache seam if the announcement list became mutable.
- Route-level code splitting past a size threshold, via React Router's `lazy` with
  named exports (kept compatible with the no-default-export rule).
- Highlight the matched substring in search results and add a `/` shortcut to focus
  the search field.
- Pagination or list virtualization past a few hundred items.
- Full i18n; the layout is already RTL-ready.

## Tests

87 tests across 21 files with Vitest, React Testing Library, and jsdom: the data
mapping and guard (including acronym preservation), cache semantics (abort without
cancel and single-item write-through), combined search + category, the debounce
hook, every page state, the bookmark store (malformed and cleared storage, cross-tab
no-clobber), Back restoring both search and category, route-change focus, and the
error boundary.
