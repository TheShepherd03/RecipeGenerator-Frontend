import { ResolveFn, Routes } from '@angular/router';
import { capitalise, pageTitle } from './core/page-title';

/** "Seafood recipes | RecipeGen", "Japanese cuisine | RecipeGen". */
const browseTitle: ResolveFn<string> = (route) => {
  const name = capitalise(route.paramMap.get('name') ?? '');
  return pageTitle(route.data['kind'] === 'category' ? `${name} recipes` : `${name} cuisine`);
};

/** Follows the query, so it re-runs on every /search navigation. */
const searchTitle: ResolveFn<string> = (route) => {
  const q = route.queryParamMap.get('q')?.trim();
  return pageTitle(q ? `“${q}” – Search` : 'Search recipes');
};

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: pageTitle('Discover recipes'),
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  { path: 'home', pathMatch: 'full', redirectTo: '' },
  {
    path: 'search',
    title: searchTitle,
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
    loadComponent: () => import('./pages/search/search.component').then((m) => m.SearchComponent),
  },
  {
    path: 'browse',
    title: pageTitle('Browse'),
    loadComponent: () => import('./pages/browse/browse.component').then((m) => m.BrowseComponent),
  },
  {
    path: 'browse/category/:name',
    title: browseTitle,
    data: { kind: 'category' },
    loadComponent: () =>
      import('./pages/browse-list/browse-list.component').then((m) => m.BrowseListComponent),
  },
  {
    path: 'browse/area/:name',
    title: browseTitle,
    data: { kind: 'area' },
    loadComponent: () =>
      import('./pages/browse-list/browse-list.component').then((m) => m.BrowseListComponent),
  },
  {
    // The title is set by the page once the recipe has loaded.
    path: 'recipe/:id',
    loadComponent: () =>
      import('./pages/recipe-detail/recipe-detail.component').then((m) => m.RecipeDetailComponent),
  },
  {
    path: 'favourites',
    title: pageTitle('Favourites'),
    loadComponent: () =>
      import('./pages/favourites/favourites.component').then((m) => m.FavouritesComponent),
  },
  {
    path: '**',
    title: pageTitle('Page not found'),
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
