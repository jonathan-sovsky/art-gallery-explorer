# Gallery Explorer

Browse, search, and save artworks from the Cleveland Museum of Art's open access collection: over 40,000 paintings, photographs, prints, and objects, all released under CC0.

**Live site:** https://art-gallery-explorer-five.vercel.app

![Gallery view with a justified grid of paintings](docs/screenshots/gallery.jpg)

## Features

- **Search as you type** across artists, titles, places, and subjects (debounced, so it waits until you pause)
- **Filters** by artwork type (Painting, Photograph, Print, and 14 more) and by period, from ancient works to today
- **Infinite scroll** that loads 30 artworks at a time, with a "Load more" button for keyboard users
- **Justified photo grid**: every row is the same height and every artwork keeps its own shape, like a photographer's portfolio
- **Detail view** with a large image, a full-screen lightbox, the museum's description, "Did you know?" notes, and the catalogue facts (medium, measurements, gallery location, credit line)
- **Favorites** saved in `localStorage`, so they survive reloads and stay in sync across open tabs
- **Back button keeps your place**: returning from an artwork restores the same results and scroll position
- **Responsive** down to phone widths, with automatic **dark mode** and reduced-motion support

| Search | Detail |
| --- | --- |
| ![Search results for "water lilies"](docs/screenshots/search.jpg) | ![Detail page for Portrait of Dora Wheeler](docs/screenshots/detail.jpg) |

| Phone: gallery | Phone: detail |
| --- | --- |
| <img src="docs/screenshots/mobile-gallery.jpg" alt="Gallery on a phone" width="300"> | <img src="docs/screenshots/mobile-detail.jpg" alt="Detail page on a phone" width="300"> |

## Tech stack

- **React 19** with **Vite**
- **Redux Toolkit**: slices, RTK Query (including an infinite query), and listener middleware
- **React Router** (data router with scroll restoration)
- Plain CSS with custom properties: no UI framework
- Self-hosted fonts via Fontsource (Fraunces and Inter)
- **ESLint** with the React Hooks rules
- Hosted on **Vercel**
- Data from the [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org/) (free, no API key)

## Run it locally

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (any current LTS works).

```bash
git clone https://github.com/jonathan-sovsky/art-gallery-explorer.git
cd art-gallery-explorer
npm install
npm run dev
```

Then open http://localhost:5173. There are no environment variables or API keys to set up.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## How it works

```
src/
├── app/store.js                 Redux store: API cache, filters, favorites
├── services/museumApi.js        RTK Query endpoints for the museum API
├── lib/artwork.js               Adapters from API records to the app's artwork shape
├── features/
│   ├── filters/filtersSlice.js  Search text, type, and period
│   └── favorites/favoritesSlice.js
├── components/                  Grid, card, search bar, filters, lightbox, ...
└── pages/                       Gallery, Artwork, Favorites, Not found
```

**Data flow.** The search box and filter menus dispatch actions to the `filters` slice. The gallery page passes the current filters to `useSearchArtworksInfiniteQuery`, an RTK Query infinite query. RTK Query builds the request URL, caches each page of results by its filters, and exposes `fetchNextPage`, which an `IntersectionObserver` calls as you near the bottom of the grid. Changing a filter starts a new cached query; going back to an earlier filter reuses its cached pages.

**Adapters.** The museum's records have dozens of fields, many of them nested. `lib/artwork.js` maps each record to a small artwork object (`id`, `title`, `artist`, `date`, `type`, `image`). Components only use that shape, so switching to another museum's API means changing two files.

**Favorites.** The `favorites` slice stores a copy of each saved artwork, so the Favorites page renders without any API calls. A listener middleware writes the list to `localStorage` after every change, and a `storage` event listener keeps other open tabs in sync.

**Layout.** The grid is a wrapping flexbox where each card's `flex-grow` and `flex-basis` scale with its image's aspect ratio. Wider works take more width and every row comes out the same height, without measuring anything in JavaScript.

**Routing on Vercel.** It's a single-page app, so `vercel.json` rewrites every path to `index.html`. That way links like `/artwork/136510` work when opened directly.

**A note on CORS.** Artwork detail requests always include a `fields=` list. Besides trimming each response to the 17 fields the page shows, this works around a quirk in the museum's server cache: it ignores the `Origin` header, so a bare `/artworks/{id}` URL that a script fetched first is cached without the CORS header and browsers reject it. A query string that only browsers use keeps those cached copies browser-safe.

## Credits

Artwork data and images: [Cleveland Museum of Art Open Access](https://www.clevelandart.org/open-access), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
