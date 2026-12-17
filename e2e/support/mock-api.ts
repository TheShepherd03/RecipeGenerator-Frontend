import { Page, Route } from '@playwright/test';

/**
 * In-memory stand-in for the RecipeGen API, wired in with page.route(). It
 * follows the same contract as the real backend (see its README), so the
 * suite runs without a backend or internet access. TheMealDB images are
 * answered with a tiny PNG for the same reason.
 */

export const API_BASE = 'http://localhost:3000/api';
const IMG = 'https://www.themealdb.com/images/media/meals';

export interface MockRecipe {
  id: string;
  name: string;
  image: string | null;
  category: string | null;
  area: string | null;
  tags: string[];
  ingredients: { name: string; measure: string }[];
  steps: string[];
  youtubeUrl: string | null;
  sourceUrl: string | null;
}

export const RECIPES: MockRecipe[] = [
  {
    id: '52772',
    name: 'Teriyaki Chicken Casserole',
    image: `${IMG}/wvpsxx1468256321.jpg`,
    category: 'Chicken',
    area: 'Japanese',
    tags: ['Meat', 'Casserole'],
    ingredients: [
      { name: 'soy sauce', measure: '3/4 cup' },
      { name: 'water', measure: '1/2 cup' },
      { name: 'chicken breasts', measure: '2' },
    ],
    steps: [
      'Preheat oven to 350° F.',
      'Combine soy sauce and water in a small saucepan.',
      'Bake the chicken for 35 minutes.',
    ],
    youtubeUrl: 'https://www.youtube.com/watch?v=4aZr5hZXP_s',
    sourceUrl: null,
  },
  {
    id: '52771',
    name: 'Spicy Arrabiata Penne',
    image: `${IMG}/ustsqw1468250014.jpg`,
    category: 'Vegetarian',
    area: 'Italian',
    tags: ['Pasta'],
    ingredients: [
      { name: 'penne rigate', measure: '1 pound' },
      { name: 'olive oil', measure: '1/4 cup' },
    ],
    steps: ['Bring a large pot of water to a boil.', 'Add the penne and cook for 9 minutes.'],
    youtubeUrl: null,
    sourceUrl: 'https://www.example.com/arrabiata',
  },
  {
    id: '52773',
    name: 'Honey Teriyaki Salmon with a Particularly Long Name for Wrapping Tests',
    image: `${IMG}/xxyupu1468262513.jpg`,
    category: 'Seafood',
    area: 'Japanese',
    tags: [],
    ingredients: [{ name: 'salmon', measure: '1 lb' }],
    steps: ['Mix the sauce.', 'Grill the salmon.'],
    youtubeUrl: null,
    sourceUrl: null,
  },
];

export const CATEGORIES = [
  { name: 'Chicken', image: 'https://www.themealdb.com/images/category/chicken.png', description: 'Chicken dishes.' },
  { name: 'Seafood', image: 'https://www.themealdb.com/images/category/seafood.png', description: 'Fish and shellfish.' },
  { name: 'Vegetarian', image: 'https://www.themealdb.com/images/category/vegetarian.png', description: 'No meat.' },
];

export const AREAS = [{ name: 'Antiguan, Barbudan' }, { name: 'Italian' }, { name: 'Japanese' }, { name: 'Unknown' }];

/** 1x1 transparent PNG. */
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

/** Like the API: a summary carries only the category and cuisine its source knows. */
const summary = (
  { id, name, image }: MockRecipe,
  known: { category?: string | null; area?: string | null } = {},
) => ({ id, name, image, category: known.category ?? null, area: known.area ?? null });
const fullSummary = (recipe: MockRecipe) => summary(recipe, recipe);
const same = (a: string | null, b: string) => (a ?? '').toLowerCase() === b.toLowerCase();

export class MockApi {
  /** When set, every API call answers with this status (e.g. 502). */
  failWith: number | null = null;
  /** Delay before answering, to observe loading states. */
  delayMs = 0;
  /** Every API request the app made, as "/path?query". */
  readonly calls: string[] = [];

  async install(page: Page): Promise<void> {
    await page.route('https://www.themealdb.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL }),
    );
    await page.route(`${API_BASE}/**`, (route) => this.handle(route));
  }

  private async handle(route: Route): Promise<void> {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^\/api/, '');
    this.calls.push(`${path}${url.search}`);
    const cors = { 'Access-Control-Allow-Origin': '*' };
    if (this.delayMs) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }

    if (this.failWith) {
      await route.fulfill({
        status: this.failWith,
        headers: cors,
        json: { statusCode: this.failWith, message: 'Upstream failed', error: 'Bad Gateway' },
      });
      return;
    }

    const { status, body } = this.answer(path, url.searchParams);
    await route.fulfill({ status, headers: cors, json: body });
  }

  private answer(path: string, query: URLSearchParams): { status: number; body: unknown } {
    const ok = (body: unknown) => ({ status: 200, body });
    const notFound = (message: string) => ({
      status: 404,
      body: { statusCode: 404, message, error: 'Not Found' },
    });
    const segments = path.split('/').filter(Boolean).map(decodeURIComponent);

    if (path === '/recipes/search') {
      const q = (query.get('q') ?? '').toLowerCase();
      return query.get('by') === 'ingredient'
        ? ok(RECIPES.filter((r) => r.ingredients.some((i) => i.name.toLowerCase().includes(q))).map((r) => summary(r)))
        : ok(RECIPES.filter((r) => r.name.toLowerCase().includes(q)).map(fullSummary));
    }
    if (path === '/recipes/random') {
      return ok(RECIPES[1]);
    }
    if (segments[0] === 'recipes' && segments.length === 2) {
      const recipe = RECIPES.find((r) => r.id === segments[1]);
      return recipe ? ok(recipe) : notFound(`Recipe ${segments[1]} was not found.`);
    }
    if (path === '/categories') {
      return ok(CATEGORIES);
    }
    if (segments[0] === 'categories' && segments[2] === 'recipes') {
      const category = CATEGORIES.find((c) => same(c.name, segments[1]));
      return category
        ? ok(RECIPES.filter((r) => same(r.category, category.name)).map((r) => summary(r, { category: category.name })))
        : notFound(`Category "${segments[1]}" was not found.`);
    }
    if (path === '/areas') {
      return ok(AREAS);
    }
    if (segments[0] === 'areas' && segments[2] === 'recipes') {
      const area = AREAS.find((a) => same(a.name, segments[1]));
      return area
        ? ok(RECIPES.filter((r) => same(r.area, area.name)).map((r) => summary(r, { area: area.name })))
        : notFound(`Cuisine "${segments[1]}" was not found.`);
    }
    return notFound(`Cannot GET ${path}`);
  }
}
