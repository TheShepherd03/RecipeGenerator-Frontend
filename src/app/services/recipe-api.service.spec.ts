import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideTestEnvironment, SUMMARIES, TEST_API, TERIYAKI } from '../../testing/test-helpers';
import { RecipeApiService } from './recipe-api.service';

describe('RecipeApiService', () => {
  let api: RecipeApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideTestEnvironment([]) });
    api = TestBed.inject(RecipeApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('searches with q and by query parameters', () => {
    let result: unknown;
    api.search('chicken breast', 'ingredient').subscribe((r) => (result = r));

    const req = http.expectOne((r) => r.url === `${TEST_API}/recipes/search`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('chicken breast');
    expect(req.request.params.get('by')).toBe('ingredient');
    req.flush(SUMMARIES);
    expect(result).toEqual(SUMMARIES);
  });

  it('gets a random recipe and a recipe by id', () => {
    api.random().subscribe();
    http.expectOne(`${TEST_API}/recipes/random`).flush(TERIYAKI);

    let recipe: unknown;
    api.recipe('52772').subscribe((r) => (recipe = r));
    http.expectOne(`${TEST_API}/recipes/52772`).flush(TERIYAKI);
    expect(recipe).toEqual(TERIYAKI);
  });

  it('lists categories and cuisines and their recipes, encoding names', () => {
    api.categories().subscribe();
    const req = http.expectOne(`${TEST_API}/categories`);
    expect(req.request.method).toBe('GET');
    req.flush([]);

    api.recipesByCategory('Seafood').subscribe();
    http.expectOne(`${TEST_API}/categories/Seafood/recipes`).flush([]);

    api.areas().subscribe();
    http.expectOne(`${TEST_API}/areas`).flush([]);

    api.recipesByArea('Antiguan, Barbudan').subscribe();
    http.expectOne(`${TEST_API}/areas/Antiguan%2C%20Barbudan/recipes`).flush([]);
  });
});
