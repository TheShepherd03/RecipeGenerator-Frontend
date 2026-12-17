import { IMAGE_LOADER, PRECONNECT_CHECK_BLOCKLIST } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes as appRoutes } from '../app/app.routes';
import { API_URL } from '../app/core/api-url.token';
import { mealDbImageLoader } from '../app/core/mealdb-image-loader';
import { FAVOURITES_STORAGE_KEY } from '../app/services/favourites.service';
import { Category, Recipe, RecipeSummary } from '../app/models/recipe.model';

export const TEST_API = 'http://api.test/api';

/** HttpClient with a testing backend, the app routes and the image loader. */
export function provideTestEnvironment(routes: Routes = appRoutes): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideHttpClientTesting(),
    { provide: API_URL, useValue: TEST_API },
    { provide: IMAGE_LOADER, useValue: mealDbImageLoader },
    // index.html preconnects to TheMealDB; the Karma page does not.
    { provide: PRECONNECT_CHECK_BLOCKLIST, useValue: 'https://www.themealdb.com' },
  ];
}

/** Configures TestBed with the app routes and opens `url` through the router. */
export async function openPage(url: string): Promise<{
  harness: RouterTestingHarness;
  http: HttpTestingController;
  element: HTMLElement;
}> {
  TestBed.configureTestingModule({ providers: provideTestEnvironment() });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  return {
    harness,
    http: TestBed.inject(HttpTestingController),
    element: harness.routeNativeElement as HTMLElement,
  };
}

/** Lets signals, effects and the template catch up after a flush. */
export async function settle(harness: RouterTestingHarness): Promise<void> {
  await harness.fixture.whenStable();
  harness.detectChanges();
}

export function text(element: Element | null | undefined): string {
  return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function clearFavourites(): void {
  localStorage.removeItem(FAVOURITES_STORAGE_KEY);
}

const IMG = 'https://www.themealdb.com/images/media/meals';

export const TERIYAKI: Recipe = {
  id: '52772',
  name: 'Teriyaki Chicken Casserole',
  image: `${IMG}/wvpsxx1468256321.jpg`,
  category: 'Chicken',
  area: 'Japanese',
  tags: ['Meat', 'Casserole'],
  ingredients: [
    { name: 'soy sauce', measure: '3/4 cup' },
    { name: 'water', measure: '1/2 cup' },
    { name: 'salt', measure: '' },
  ],
  steps: ['Preheat oven to 350° F.', 'Combine soy sauce and water.', 'Bake 35 minutes.'],
  youtubeUrl: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
  sourceUrl: null,
};

export const SUMMARIES: RecipeSummary[] = [
  { id: '52772', name: 'Teriyaki Chicken Casserole', image: `${IMG}/wvpsxx1468256321.jpg` },
  { id: '52771', name: 'Spicy Arrabiata Penne', image: `${IMG}/ustsqw1468250014.jpg` },
  { id: '52773', name: 'Honey Teriyaki Salmon', image: null },
];

export const CATEGORIES: Category[] = [
  {
    name: 'Chicken',
    image: 'https://www.themealdb.com/images/category/chicken.png',
    description: 'Chicken is a type of domesticated fowl.',
  },
  {
    name: 'Seafood',
    image: 'https://www.themealdb.com/images/category/seafood.png',
    description: 'Seafood is any form of sea life regarded as food.',
  },
];
