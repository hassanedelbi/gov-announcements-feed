# Government Announcements Feed

A small web app where residents can browse, search, bookmark, and read official
government announcements.

Built as a client-side React single-page app with React Router and TypeScript,
bundled by Vite.

## Prerequisites

- Node.js 22.12+ (developed on Node 24, the current LTS)
- npm

## Install & run

```sh
npm install
npm start          # dev server at http://localhost:5173
```

Other scripts:

```sh
npm run build      # type-check + production build to dist/
npm run preview    # serve the production build locally
```

## Tech stack

- **React 19** + **React Router 7**
- **TypeScript**
- **Vite** for dev server and bundling
- **Plain CSS**, no UI component libraries
- **Native `fetch`**, no data-fetching libraries

## Architecture

Notes on structure, the data layer, and bookmark persistence will be documented
here as the app is built out.

## Status

Early scaffold, feature implementation in progress.
