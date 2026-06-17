# Government Announcements Feed

A client-side React single-page app where residents can browse, search, bookmark,
and read official government announcements. Built with React, React Router, and
TypeScript, bundled by Vite.

## Prerequisites

- Node.js `22.12+` (developed on Node 24; see `.nvmrc`)
- npm

## Install and run

```sh
npm install
npm start          # dev server at http://localhost:5173
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm start` / `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) then production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the test suite once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run check` | Lint and format check (Biome), warnings fail |
| `npm run fix` | Apply safe lint and format fixes |
| `npm run arch` | Check the architecture against Feature-Sliced Design (Steiger) |

The same gates run in CI (`.github/workflows/ci.yml`) on every push and pull
request: `check`, `build`, `test`, `arch`.

## Technical choices

- Styling is plain CSS with design tokens; no UI component library.
- Data loading uses the native `fetch` API; no data-fetching library.
- Runtime dependencies are kept to React and React Router.

## Data

Announcements are derived from `https://jsonplaceholder.typicode.com/posts`. Each
post is mapped onto a domain `Announcement` (`src/entities/announcement/model/map-post.ts`):

- `id` is kept as is.
- `title` is converted to Title Case.
- `body` is kept as is.
- `category` is derived from `id % 4`: `0` Health, `1` Transport, `2` Education,
  otherwise Infrastructure.
- `isUrgent` is `id % 7 === 0`.

## Architecture

### Feature-Sliced Design

The code is organised in FSD layers, each earning its place, and linted by Steiger:

```
src/
  app/        router, root layout, nav bar, theme toggle, global styles
  pages/      feed, announcement (detail), bookmarks, not-found
  entities/   announcement: domain type, post mapping, session cache, card
  features/   bookmark: the bookmark store and toggle action
  shared/     api (fetch client), config (base URL), lib (title case, abort
              helper, theme hook), ui (icons)
```

The `widgets` layer is intentionally omitted: there are no composite blocks reused
across pages, so adding it would be structure for its own sake. Each slice and
segment exposes a public API through an `index.ts` barrel, and cross-layer imports
only ever point downward.

A small but deliberate FSD detail: the bookmark toggle is a `feature`, but the
announcement card is an `entity`, and an entity must not depend on a feature. So
the card stays pure by exposing an optional `action` slot, and each page fills that
slot with the feature's `<BookmarkButton />`. The dependency points the right way.

### Data layer: a session cache, not a fetching library

There is no React Query or SWR. Instead, `entities/announcement/api` holds a small
module-scoped cache (`announcements-cache.ts`):

- The list is fetched once and memoised for the session.
- Concurrent callers share one in-flight promise, so React StrictMode double-mounts
  and fast navigation do not trigger duplicate requests.
- Failures are not cached, so the Retry buttons can re-fetch.
- Each caller can pass an `AbortSignal`. Aborting rejects that caller's await (for
  example, on unmount) without cancelling the shared fetch that other views still
  depend on.

This is what makes the detail page reuse data instead of re-requesting it:
navigating from the feed reads the announcement synchronously from the cache, so no
second request is made. A direct deep link to `/announcements/:id` (cold cache)
falls back to fetching that single post, with its own loading, error, and
not-found handling. The same pattern backs `/bookmarks`: opened directly with a
cold cache, it loads the dataset first and then filters.

### Filter state lives in the URL

The feed keeps its search text and category filter in the query string via
`useSearchParams`. Filtered views are shareable, and going Back from a detail page
returns to the feed with its search and filter intact for free: it is an ordinary
history pop to the feed's URL, which already encodes them.

### Bookmarks

Bookmark state is a single module-level store consumed through
`useSyncExternalStore` (`features/bookmark/model/bookmarks-store.ts`):

- The snapshot is a `Set` whose reference only changes on a real mutation, so
  `useSyncExternalStore` compares it stably and avoids a render loop.
- State is persisted to `localStorage` on every change; reads tolerate malformed or
  unavailable storage and start empty rather than crashing.
- A single `storage` event listener keeps the count and toggles in sync across tabs.

The nav bar count badge, the feed and detail toggles, and the `/bookmarks` page all
subscribe to this one store, so they stay consistent without any shared context or
prop drilling.

### Theming

Light and dark themes are driven by the CSS `light-dark()` function over a single
set of design tokens, with `color-scheme` set on the root. The toggle writes a
`data-theme` attribute (and `localStorage`); with no attribute set, the operating
system preference wins. The bookmark toggle and theme toggle use different ARIA
patterns on purpose: the theme toggle is an action that switches between two equal
modes (a changing action label, no `aria-pressed`), while a bookmark is a binary
on or off state (a constant label plus `aria-pressed`).

### Accessibility, resilience, and SEO

- Keyboard focus is visible everywhere (`:focus-visible`), and a route change moves
  focus to the main region so keyboard and screen-reader users start at the top of
  the new page. Body and muted text meet WCAG AA contrast in both themes, and the
  feed announces its result count through a polite live region as filters change.
- A root error boundary (the router's `errorElement`) renders a recoverable
  fallback instead of a blank screen if a route throws.
- SEO is handled mechanically for a client-rendered app: a meta description,
  `robots.txt`, crawlable `<a>` links from React Router, and a small per-route
  `document.title` hook. There is no server rendering.
- A Lighthouse pass on the production build scored 100 for Accessibility, Best
  Practices, and SEO. To reproduce it, run `npm run build && npm run preview`,
  then audit `http://localhost:4173` with Lighthouse from your browser or CLI.

### Deployment

The app is deployed on Vercel. `vercel.json` rewrites every path to `index.html`,
so deep links such as `/announcements/5` resolve correctly after a refresh on the
static host.

### Tooling

- **Biome** for linting and formatting, configured from the `all` preset with each
  disabled rule documented in `biome.jsonc`. `npm run check` runs with
  `--error-on-warnings`, so any diagnostic fails the build.
- **Steiger** with the Feature-Sliced Design plugin enforces the layering above.
- **Vitest** with React Testing Library and jsdom: 63 tests across 18 files,
  covering the data mapping, the cache semantics, every page's states, the bookmark
  store (including malformed storage and cross-tab sync), the back-preserves-filters
  navigation flow, route-change focus, and the error boundary.

### Deliberately not included

Naming what was left out, and why, is part of the design:

- **No Redux, Zustand, or React Context.** The URL holds filter state, localStorage
  holds bookmarks, and a module-level cache holds the fetched list. Those three
  cover every piece of shared state, so a state-management library would be weight
  without benefit.
- **No React Router data loaders.** The list is load-once and immutable, so a loader
  would still need the same cache underneath, while adding router-wrapper friction
  to tests. The router stays routing-only.
- **No `widgets` FSD layer.** Nothing is a composite block reused across pages.
- **No virtualization or pagination.** The dataset is 100 items.
- **No SSR, prerender, or PWA.** This is a deliberately client-rendered SPA for a
  fixed placeholder dataset.

## Known limitations and trade-offs

- **Theme flash.** The theme is applied after the first paint, so if a visitor's
  saved theme differs from their OS preference there can be a brief flash of the OS
  theme on load. A blocking inline script in `index.html` would remove it, at the
  cost of the current no-extra-script simplicity.
- **`light-dark()` browser baseline.** Theming relies on `light-dark()`, which is
  Baseline 2024. Older browsers would not get the themed palette.
- **No runtime response validation.** Responses are typed by assertion rather than
  validated at runtime. Against a single API with a known, fixed shape, a schema
  validator would add a runtime dependency and ceremony for little practical gain,
  so the small risk of malformed data is accepted deliberately.
- **The cache is not revalidated.** The announcement list is treated as immutable
  for the session; there is no background refresh. A full page reload re-fetches.
- **Bookmark store has no selector.** Every mounted bookmark button subscribes to
  the whole store, so toggling one bookmark re-renders all of them. This is
  negligible for the 100-item dataset; `useSyncExternalStoreWithSelector` (a
  React-maintained shim, not a new dependency) would scope updates if it grew.
- **Single-page-app SEO.** Because the app is client-rendered, a crawler that does
  not execute JavaScript sees only the shell. SEO is addressed mechanically (meta
  description, `robots.txt`, crawlable links, per-route titles) rather than through
  server rendering.
- **Internationalisation.** The layout uses CSS logical properties and is
  RTL-ready, but the content is English placeholder data and no i18n layer is
  included. The structure leaves a clear place to add one.
- **Performance ceiling.** As a client-rendered SPA, the feed's largest paint
  waits on the data fetch, so Lighthouse Performance trails the other categories.
  Measure it against the production build (`npm run preview`), not the dev server,
  which is unminified and runs the Vite client.
