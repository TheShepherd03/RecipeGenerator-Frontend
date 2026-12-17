import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { FavouritesService } from '../../services/favourites.service';
import { clearFavourites, openPage, settle, TEST_API, TERIYAKI, text } from '../../../testing/test-helpers';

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
    expect(element.querySelector('img')!.getAttribute('alt')).toBe('Teriyaki Chicken Casserole');

    const links = element.querySelectorAll<HTMLAnchorElement>('.facts a');
    expect([...links].map((a) => a.getAttribute('href'))).toEqual([
      '/browse/category/Chicken',
      '/browse/area/Japanese',
    ]);
    expect([...element.querySelectorAll('.tag')].map((t) => text(t))).toEqual(['Meat', 'Casserole']);

    const ingredients = [...element.querySelectorAll('.ingredients li')].map((li) => text(li));
    expect(ingredients).toEqual(['3/4 cup soy sauce', '1/2 cup water', 'salt']);
    expect(element.querySelectorAll('ol.steps li').length).toBe(3);

    const youtube = [...element.querySelectorAll<HTMLAnchorElement>('a')].find((a) => text(a).startsWith('Watch on YouTube'))!;
    expect(youtube.href).toBe(TERIYAKI.youtubeUrl!);
    expect(youtube.target).toBe('_blank');
    expect(youtube.rel).toContain('noopener');
    expect(text(element)).not.toContain('Original recipe');
  });

  it('saves the recipe to favourites and removes it again', async () => {
    const { harness, http, element } = await openPage('/recipe/52772');
    http.expectOne(`${TEST_API}/recipes/52772`).flush({ ...TERIYAKI, sourceUrl: 'https://example.com/r' });
    await settle(harness);
    expect(text(element)).toContain('Original recipe');

    const button = element.querySelector<HTMLButtonElement>('app-favourite-button button')!;
    expect(text(button)).toBe('Save to favourites');
    button.click();
    await settle(harness);

    const favourites = TestBed.inject(FavouritesService);
    expect(favourites.favourites()).toEqual([
      { id: TERIYAKI.id, name: TERIYAKI.name, image: TERIYAKI.image },
    ]);
    expect(text(button)).toBe('Remove from favourites');
    expect(text(element.querySelector('app-favourite-button [role="status"]'))).toBe(
      'Teriyaki Chicken Casserole saved to favourites',
    );

    button.click();
    await settle(harness);
    expect(favourites.count()).toBe(0);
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

    element.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await settle(harness);
    http.expectOne(`${TEST_API}/recipes/52772`).flush(TERIYAKI);
    await settle(harness);
    expect(text(element.querySelector('h1'))).toBe('Teriyaki Chicken Casserole');
  });
});
