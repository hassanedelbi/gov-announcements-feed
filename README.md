# Government Announcements Feed

A client-side React SPA to browse, search, bookmark, and read government
announcements. React + React Router + TypeScript, bundled by Vite.

- Live demo: https://gov-announcements-feed.vercel.app
- Repository: https://github.com/hassanedelbi/gov-announcements-feed

![Lighthouse 100 for Performance, Accessibility, Best Practices, and SEO](docs/lighthouse.png)

## Run

Requires Node `22.12+` (developed on 24; see `.nvmrc`).

```sh
npm install
npm start          # dev server at http://localhost:5173
```

Also: `npm run build` (type-check + production build), `npm test`, `npm run check`
(Biome lint/format), `npm run arch` (Steiger FSD check). CI runs all four.

## Architecture decisions

Plain CSS, native `fetch`, React and React Router only. Each choice below is the
smallest tool that covers its job without a runtime dependency. The folder
structure, edge cases, accessibility, and SEO details live in
[ARCHITECTURE.md](./ARCHITECTURE.md).

| Area | Chosen | Rejected | Why |
|------|--------|----------|-----|
| Client state | Module cache + URL params + localStorage | Redux / Zustand / Context | Every piece of state has a natural home, so a global store would be ceremony. |
| Data layer | A session cache with a `withSignal` wrapper | React Router data loaders | The no-refetch win comes from the cache, not the router; loaders add test friction and can abort the promise shared by all callers. |
| Filter state | The URL query string | Component state | Searches become shareable and Back restores them as an ordinary history pop. |
| Response safety | A handwritten `isPost` guard | Zod / a schema library | One known shape, validated at the fetch boundary, with no added dependency. |
| Structure | Feature-Sliced Design | A flat `src/` | Demonstrates how a larger codebase would scale; the data layer is the part I would keep under tighter scope. |

The data layer is the standout: it fetches the list once, shares one in-flight
promise, does not cache failures, and uses a per-caller abort that never cancels
the shared fetch. Feed to detail reuses data with no second request; a cold deep
link fetches one post and writes it through the cache. Filter state lives in the
URL, so searches are shareable and Back restores them.

## Limitations and trade-offs

- **No runtime schema validation.** The `isPost` boundary guard covers the known
  shape; a full validator would add a runtime dependency for little gain.
- **Session cache, no revalidation.** The list is treated as immutable for the
  session; the cache is the single seam where revalidation would slot in.
- **`light-dark()`** needs a 2024-baseline browser.
- **SEO is mechanical** (robots.txt, sitemap, per-route titles), not server-rendered.
- **RTL-ready, not localized.** Logical properties throughout; the content is
  English placeholder data.

## Tests

87 tests across 21 files (Vitest, React Testing Library, jsdom): the data mapping
and guard, cache semantics (abort without cancel, write-through), combined
search + category, every page state, the bookmark store (malformed and cleared
storage, cross-tab), Back restoring search and category, route-change focus, and
the error boundary.
