# RecipeGen

RecipeGen is a recipe discovery app. Search recipes by name or by main ingredient, get a
random recipe, browse by category or cuisine, and keep a list of favourites. Recipes and
photos come from [TheMealDB](https://www.themealdb.com) through the RecipeGen API.

This repository is the Angular frontend. The REST API (NestJS) lives in a separate
repository. RecipeGen is read-only: there are no accounts and nothing is written to a server.

**Live app:** https://recipe-generator-frontend-two.vercel.app

## Screenshots

| Home | Search |
| --- | --- |
| ![Home page with search, Surprise me and categories](docs/screenshots/home.png) | ![Search results for curry](docs/screenshots/search-name.png) |

| Recipe | Browse |
| --- | --- |
| ![Recipe page with ingredients and numbered method](docs/screenshots/recipe.png) | ![Browse by category and cuisine](docs/screenshots/browse.png) |

<img src="docs/screenshots/phone-recipe.png" alt="Recipe page on a phone" width="260">

## Features

- **Home** – a search box with a Dish name / Main ingredient toggle, one-tap popular
  ingredients, a saffron **Surprise me** button that opens a random recipe, a mosaic and a row
  of recipes from the featured category of the day, category circles, and a band of cuisines.
- **Search** – by dish name or by main ingredient; the field's label and placeholder follow the
  mode. The query lives in the URL (`/search?q=salmon&by=ingredient`), so results survive a
  reload and can be shared. The search bar stays visible in every state: skeleton cards while
  loading, a no-results page with spelling tips and a switch-mode button, an error that keeps
  the query and offers **Try again**, and a "Looking for a dish called … instead?" suggestion
  under the results. Ingredient results show only name and photo, because the API does not
  know their category or cuisine.
- **Browse** – every category and every cuisine (TheMealDB's placeholder "Unknown" area is
  hidden), each opening a list of its recipes. Unknown names show a "not found" message, and
  cuisines without recipes say so.
- **Recipe page** – photo, category and cuisine labels (linking to their lists), tags,
  ingredients with measures in their own column, numbered steps, YouTube and source links when
  TheMealDB has them, a Save button, jump links to Ingredients and Method on phones, and more
  recipes from the same category.
- **Favourites** – the heart on every card and the Save button on the recipe page. Favourites
  live in `localStorage` (this browser only), stay in sync across tabs and show as a count in
  the header. Removing one is immediate and offers **Undo** in a six-second toast (paused while
  hovered or focused) that puts the recipe back in its place.
- **404 page** with a dish-name search, and a page title for every route (search and recipe
  titles follow the query and the recipe).
- **Accessible** – WCAG AA contrast, a skip link, labelled controls, a 3px focus outline, 44px
  touch targets, 17px inputs (no iOS zoom), cards with one link and a separate heart button
  (never a button inside a link), status messages announced to screen readers, focus moved to
  the new page after navigation, the loading shimmer off with reduced motion, and layouts that
  work from 320px up (icon-only header and sideways-scrolling rows on phones).

## Tech stack

- [Angular 20](https://angular.dev) – standalone components, signals, zoneless change detection,
  OnPush everywhere, lazy-loaded routes
- TypeScript (strict mode) and plain CSS with design tokens
- Bricolage Grotesque and Inter, self-hosted variable fonts from [Fontsource](https://fontsource.org)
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
    app.component.*        shell: skip link, header (search, navigation), footer, toast,
                           live region
    core/                  API_URL token, HTTP error -> user message, LoadState helper,
                           image loader, "of the day" picks, home content, page titles
    models/                API contract types
    services/              RecipeApiService (HTTP), FavouritesService (localStorage),
                           FavouriteActionsService (save / remove with Undo),
                           ToastService, AnnouncerService
    shared/                recipe card, grid and skeletons, search form, quick search,
                           Surprise me, toast, icons, logo, illustrations,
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
- **A design-token layer.** `src/styles.css` defines the palette (cream and ink surfaces;
  paprika only for primary actions, saffron only for Surprise me, herb green for categories
  and calm information), type sizes that step down at 600px, a 4px spacing scale, radii and two
  shadows for floating controls, plus shared classes for buttons, inputs, the mode toggle,
  chips, labels, card grids, skeletons and empty states. Component styles only use the tokens.
- **Fonts without a third party.** Bricolage Grotesque (headings) and Inter (body) come from
  Fontsource packages; the build copies the Latin variable files to `/fonts`, `index.html`
  preloads them, and `font-display: swap` with a system fallback shows text immediately.
- **Cards are one link.** The title link stretches over the whole card; the heart is a
  separate `aria-pressed` button layered on top, named after the recipe.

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
(persistence, malformed storage, cross-tab sync, restoring a removed favourite), the Undo
toast and its timer, the error messages, image loader and
title helpers, and every page, opened through the real routes with `RouterTestingHarness`:
home (category circles, featured mosaic and cards, Surprise me), search (URL-driven query,
skeletons, empty, error and retry, two-letter hint, mode toggle and switch-mode links), browse
and the category and cuisine lists (including 404s), the recipe page (ingredients, steps,
links, more recipes, Save with Undo, 404, retry), favourites (meta lines, Undo), and the app
shell (header search, navigation, toast focus, 404 route). They use `HttpTestingController`, so no API is needed. Google
Chrome must be installed for the headless runner.

### End-to-end tests

```bash
npx playwright install chromium   # first time only
npm run e2e
```

Playwright starts `ng serve` on port 4300 and answers every API request with an in-memory
mock of the RecipeGen API (`e2e/support/mock-api.ts`); TheMealDB images are answered with a
1x1 PNG, so the suite runs without a backend or internet access. It covers searching by name
and ingredient (including reloads, switch-mode links, empty and error states), browsing, the
recipe page, Surprise me, saving favourites across reloads and removing them with Undo, the
toast timeout, unknown recipes, the 404 page, the skip link, the shimmer under reduced motion,
and a 320px check for horizontal scrolling, 44px touch targets, the icon-only header and 16px+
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
