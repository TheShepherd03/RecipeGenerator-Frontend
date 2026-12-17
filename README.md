# RecipeGen

RecipeGen is a recipe discovery app. Search recipes by name or by main ingredient, get a
random recipe, browse by category or cuisine, and keep a list of favourites. Recipes and
photos come from [TheMealDB](https://www.themealdb.com) through the RecipeGen API.

This repository is the Angular frontend. The REST API (NestJS) lives in a separate
repository. RecipeGen is read-only: there are no accounts and nothing is written to a server.

**Live app:** https://recipe-generator-frontend-two.vercel.app

## Features

- **Home** – a search box, a **Surprise me** button that opens a random recipe, a featured
  category of the day with four of its recipes, and a tile for every category.
- **Search** – by recipe name or by main ingredient, chosen with a two-option toggle. The
  query lives in the URL (`/search?q=salmon&by=ingredient`), so results survive a reload and
  can be shared. Loading, "no results" (with a tip for the other mode) and error states with
  a **Try again** button.
- **Browse** – every category (with its description) and every cuisine, each opening a list
  of its recipes. Unknown names show a "not found" message; cuisines without recipes say so.
- **Recipe page** – photo, category and cuisine (linking to their lists), tags, ingredients
  with measures, numbered steps, and links to the YouTube video and original source when
  TheMealDB has them.
- **Favourites** – save or remove a recipe from its page. Favourites are kept in
  `localStorage` (this browser only), stay in sync across tabs, show as a count in the header
  and are listed on the Favourites page.
- **404 page** for unknown URLs, and a page title for every route (search and recipe titles
  follow the query and the recipe).
- **Accessible** – WCAG AA colour contrast, a skip link, labelled controls, visible keyboard
  focus, 44px touch targets, 16px inputs (no iOS zoom), status messages announced to screen
  readers, focus moved to the new page after navigation, and a layout that works at 320px.

## Tech stack

- [Angular 20](https://angular.dev) – standalone components, signals, zoneless change detection,
  OnPush everywhere, lazy-loaded routes
- TypeScript (strict mode) and plain CSS with design tokens
- `NgOptimizedImage` with a TheMealDB image loader
- ESLint ([angular-eslint](https://github.com/angular-eslint/angular-eslint), including the
  template accessibility rules)
- Jasmine + Karma for unit tests, [Playwright](https://playwright.dev) for end-to-end tests
- Hosted on Vercel

## Architecture

```
src/
  app/
    app.config.ts          zoneless CD, router (input binding, scroll restoration),
                           HttpClient (fetch), image loader
    app.routes.ts          lazy-loaded routes and page titles
    app.component.*        shell: skip link, header navigation, footer
    core/                  API_URL token, HTTP error -> user message, LoadState helper,
                           image loader, "of the day" picks, page titles
    models/                API contract types
    services/              RecipeApiService (HTTP), FavouritesService (localStorage)
    shared/                recipe card and grid, search form, favourite button,
                           loading and error states
    pages/                 home, search, browse, browse-list, recipe-detail,
                           favourites, not-found
  styles.css               design tokens (CSS custom properties) and shared classes
  environments/            API base URL per build configuration
e2e/                       Playwright specs and the in-memory mock API
```

Key decisions:

- **Signals for state.** Pages describe what they load with `loadOnChange()`
  (`core/load-state.ts`): it watches the signals it reads (route inputs, a retry counter),
  cancels the previous request and exposes `idle | loading | success | error` as a signal the
  template switches on. No component subscribes to `ActivatedRoute`.
- **The URL is the source of truth.** Route and query parameters are bound to `input()`
  properties with `withComponentInputBinding()`; the search form only navigates.
- **One HTTP boundary.** `RecipeApiService` is the only code that calls `HttpClient`, and
  `toUserMessage()` turns failures into plain sentences (server unreachable, TheMealDB down,
  rate limited).
- **Images.** TheMealDB serves recipe photos at `/small`, `/medium` and `/large` sizes; the
  custom `NgOptimizedImage` loader puts them in the `srcset`, so phones download the small
  ones. The first cards on a page load with priority.
- **A small design-token layer.** `src/styles.css` defines colours, type sizes, spacing,
  radii and the touch-target size as CSS custom properties, plus shared `.btn`, `.input`,
  `.chip`, `.card-grid`, `.empty-state` and `.notice` classes. Component styles only use the
  tokens.

## Getting started

Prerequisites: an LTS release of Node.js supported by Angular 20 (20.19+, 22.12+ or 24) and
npm.

```bash
npm install
npm start            # ng serve on http://localhost:4200
```

`ng serve` uses `src/environments/environment.development.ts`, which points at a local API on
`http://localhost:3000/api`. Start the RecipeGen API locally (`npm run start:dev` in the
backend repository), or change `apiUrl` in that file.

### API configuration

| Build | File | Setting |
| --- | --- | --- |
| `ng serve` / `ng build -c development` | `src/environments/environment.development.ts` | `apiUrl` |
| `ng build` (production, default) | `src/environments/environment.ts` | `PRODUCTION_API_URL` |

`PRODUCTION_API_URL` is the single place to change the production backend address. It
defaults to `https://recipegen-api.vercel.app/api`; update it to the deployed API's URL.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Development server with live reload |
| `npm run build` | Production build into `dist/recipe-generator-frontend/browser` |
| `npm run lint` | ESLint for TypeScript, templates and e2e specs |
| `npm test` | Unit tests in watch mode (Karma) |
| `npm run test:ci` | Unit tests once, in headless Chrome |
| `npm run e2e` | Playwright end-to-end tests |

## Testing

### Unit tests

```bash
npm run test:ci
```

Jasmine specs cover the API service (URLs and parameters), the favourites service
(persistence, malformed storage, cross-tab sync), the error messages, image loader and
title helpers, and every page, opened through the real routes with `RouterTestingHarness`:
home (tiles, featured recipes, Surprise me), search (URL-driven query, empty, error and
retry, validation, mode toggle), browse and the category and cuisine lists (including
404s), the recipe page (ingredients, steps, links, favourites, 404, retry), favourites, the
app shell and the 404 route. They use `HttpTestingController`, so no API is needed. Google
Chrome must be installed for the headless runner.

### End-to-end tests

```bash
npx playwright install chromium   # first time only
npm run e2e
```

Playwright starts `ng serve` on port 4300 and answers every API request with an in-memory
mock of the RecipeGen API (`e2e/support/mock-api.ts`); TheMealDB images are answered with a
1x1 PNG, so the suite runs without a backend or internet access. It covers searching by name
and ingredient (including reloads, empty and error states), browsing, the recipe page,
Surprise me, saving and removing favourites across reloads, unknown recipes, the 404 page,
the skip link, and a 320px check for horizontal scrolling, 44px touch targets and 16px
inputs.

## Deployment

The app is a static single-page application deployed on Vercel.

- Build command: `npm run build`
- Output directory: `dist/recipe-generator-frontend/browser`
- `vercel.json` rewrites unknown paths to `index.html`, so deep links such as
  `/recipe/52772` load the app (which shows its own 404 page for unknown routes).

Before deploying against a new backend, set `PRODUCTION_API_URL` in
`src/environments/environment.ts` and make sure the backend allows the frontend's origin in
its `CORS_ORIGINS`.

## Data source

Recipe data and images are provided by [TheMealDB](https://www.themealdb.com).
