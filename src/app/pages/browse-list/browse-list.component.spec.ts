import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { openPage, settle, SUMMARIES, TEST_API, text } from '../../../testing/test-helpers';

describe('BrowseListComponent', () => {
  const title = () => TestBed.inject(Title).getTitle();

  it('lists the recipes of a category', async () => {
    const { harness, http, element } = await openPage('/browse/category/seafood');
    expect(title()).toBe('Seafood recipes | RecipeGen');
    expect(element.querySelector('app-recipe-skeletons')).not.toBeNull();

    http.expectOne(`${TEST_API}/categories/seafood/recipes`).flush(SUMMARIES);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Seafood recipes');
    expect(text(element.querySelector('[aria-current="page"]'))).toBe('Seafood');
    expect(element.querySelectorAll('app-recipe-card').length).toBe(3);
    expect(text(element.querySelector('.list-head__count'))).toBe('3 recipes');
  });

  it('lists the recipes of a cuisine, or says there are none', async () => {
    const { harness, http, element } = await openPage('/browse/area/Antiguan%2C%20Barbudan');
    expect(title()).toBe('Antiguan, Barbudan recipes | RecipeGen');
    http.expectOne(`${TEST_API}/areas/Antiguan%2C%20Barbudan/recipes`).flush([]);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Antiguan, Barbudan recipes');
    expect(text(element.querySelector('.empty'))).toContain('No Antiguan, Barbudan recipes yet');
  });

  it('says when a category does not exist', async () => {
    const { harness, http, element } = await openPage('/browse/category/Nope');
    http
      .expectOne(`${TEST_API}/categories/Nope/recipes`)
      .flush({ message: 'Category "Nope" was not found.' }, { status: 404, statusText: 'Not Found' });
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Category not found');
    expect(text(element)).toContain('We couldn\'t find a category called “Nope”.');
    expect(title()).toBe('Category not found | RecipeGen');
  });
});
