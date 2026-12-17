import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { FavouritesService } from '../../services/favourites.service';
import { ToastService } from '../../services/toast.service';
import { clearFavourites, openPage, settle, SUMMARIES, TEST_API, TERIYAKI, text } from '../../../testing/test-helpers';

describe('RecipeDetailComponent', () => {
  const title = () => TestBed.inject(Title).getTitle();

  beforeEach(() => clearFavourites());
  afterEach(() => clearFavourites());

  it('renders the recipe and follows it in the page title', async () => {
    const { harness, http, element } = await openPage('/recipe/52772');
    expect(text(element)).toContain('Loading recipe');
    expect(title()).toBe('Recipe | RecipeGen');

    http.expectOne(`${TEST_API}/recipes/52772`).flush(TERIYAKI);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Teriyaki Chicken Casserole');
    expect(title()).toBe('Teriyaki Chicken Casserole | RecipeGen');
    expect(element.querySelector('.recipe__photo img')!.getAttribute('alt')).toBe('Teriyaki Chicken Casserole');

    const crumbs = [...element.querySelectorAll('nav[aria-label="Breadcrumb"] li')].map((li) => text(li));
    expect(crumbs.filter((c) => c !== '/')).toEqual(['Browse', 'Chicken', 'Teriyaki Chicken Casserole']);

    const labels = [...element.querySelectorAll<HTMLAnchorElement>('.recipe__labels a')];
    expect(labels.map((a) => text(a))).toEqual(['Category: Chicken', 'Cuisine: Japanese']);
    expect(labels.map((a) => a.getAttribute('href'))).toEqual(['/browse/category/Chicken', '/browse/area/Japanese']);
    expect(text(element.querySelector('.recipe__tags'))).toBe('Tags: Meat · Casserole');

    const ingredients = [...element.querySelectorAll('.ingredients__list li')].map((li) => text(li));
    expect(ingredients).toEqual(['3/4 cup soy sauce', '1/2 cup water', 'salt']);
    expect(text(element.querySelector('.ingredients__count'))).toBe('(3)');

    const steps = [...element.querySelectorAll('ol.steps > li')];
    expect(steps.length).toBe(3);
    expect(text(steps[0].querySelector('.step__text'))).toBe('Preheat oven to 350° F.');

    const youtube = [...element.querySelectorAll<HTMLAnchorElement>('a')].find((a) => text(a).includes('Watch on YouTube'))!;
    expect(youtube.href).toBe(TERIYAKI.youtubeUrl!);
    expect(youtube.target).toBe('_blank');
    expect(youtube.rel).toContain('noopener');
    expect(text(element)).not.toContain('Original recipe');

    const jump = [...element.querySelectorAll('nav[aria-label="On this page"] a')].map((a) => text(a));
    expect(jump).toEqual(['Ingredients (3)', 'Method (3)']);
  });

  it('shows more recipes from the same category, without the current one', async () => {
    const { harness, http, element } = await openPage('/recipe/52772');
    http.expectOne(`${TEST_API}/recipes/52772`).flush(TERIYAKI);
    await settle(harness);

    http.expectOne(`${TEST_API}/categories/Chicken/recipes`).flush(SUMMARIES);
    await settle(harness);

    expect(text(element.querySelector('#more-title'))).toBe('More Chicken recipes');
    const names = [...element.querySelectorAll('section[aria-labelledby="more-title"] .card__link')].map((a) => text(a));
    expect(names).toEqual(['Spicy Arrabiata Penne', 'Honey Teriyaki Salmon']);
  });

  it('saves the recipe to favourites and removes it with an Undo toast', async () => {
    const { harness, http, element } = await openPage('/recipe/52772');
    http.expectOne(`${TEST_API}/recipes/52772`).flush({ ...TERIYAKI, sourceUrl: 'https://example.com/r' });
    await settle(harness);
    expect(text(element)).toContain('Original recipe');

    const button = element.querySelector<HTMLButtonElement>('.recipe__save')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(text(button)).toBe('Save to favourites');
    button.click();
    await settle(harness);

    const favourites = TestBed.inject(FavouritesService);
    expect(favourites.favourites()).toEqual([
      { id: TERIYAKI.id, name: TERIYAKI.name, image: TERIYAKI.image, category: 'Chicken', area: 'Japanese' },
    ]);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(text(button)).toBe('Saved');

    button.click();
    await settle(harness);
    expect(favourites.count()).toBe(0);
    expect(TestBed.inject(ToastService).toast()?.message).toBe('Removed Teriyaki Chicken Casserole from favourites.');
  });

  it('shows a not-found page for an unknown recipe', async () => {
    const { harness, http, element } = await openPage('/recipe/1');
    http.expectOne(`${TEST_API}/recipes/1`).flush({ message: 'Recipe 1 was not found.' }, { status: 404, statusText: 'Not Found' });
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Recipe not found');
    expect(title()).toBe('Recipe not found | RecipeGen');
  });

  it('offers a retry when loading fails', async () => {
    const { harness, http, element } = await openPage('/recipe/52772');
    http.expectOne(`${TEST_API}/recipes/52772`).flush(null, { status: 502, statusText: 'Bad Gateway' });
    await settle(harness);
    expect(text(element.querySelector('[role="alert"]'))).toContain("We couldn't load this recipe");

    element.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await settle(harness);
    http.expectOne(`${TEST_API}/recipes/52772`).flush(TERIYAKI);
    await settle(harness);
    expect(text(element.querySelector('h1'))).toBe('Teriyaki Chicken Casserole');
  });
});
