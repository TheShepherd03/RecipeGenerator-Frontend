import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { CATEGORIES, openPage, settle, SUMMARIES, TEST_API, TERIYAKI, text } from '../../../testing/test-helpers';
import { pickOfTheDay } from '../../core/featured';

describe('HomeComponent', () => {
  const featured = pickOfTheDay(CATEGORIES, new Date())!;

  it('shows the search form, category tiles and featured recipes', async () => {
    const { harness, http, element } = await openPage('/');
    expect(TestBed.inject(Title).getTitle()).toBe('Discover recipes | RecipeGen');
    expect(element.querySelector('form[role="search"]')).not.toBeNull();
    expect(text(element)).toContain('Loading categories');

    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    await settle(harness);

    const tiles = [...element.querySelectorAll<HTMLAnchorElement>('.tile')];
    expect(tiles.map((tile) => text(tile))).toEqual(['Chicken', 'Seafood']);
    expect(tiles[1].getAttribute('href')).toBe('/browse/category/Seafood');

    http.expectOne(`${TEST_API}/categories/${featured.name}/recipes`).flush(SUMMARIES);
    await settle(harness);

    expect(text(element.querySelector('#featured-title'))).toBe(`Featured today · ${featured.name}`);
    expect(element.querySelectorAll('#featured-title ~ app-recipe-grid app-recipe-card').length).toBe(3);
    http.verify();
  });

  it('shows an error with a retry button when categories fail', async () => {
    const { harness, http, element } = await openPage('/');
    http.expectOne(`${TEST_API}/categories`).flush(null, { status: 502, statusText: 'Bad Gateway' });
    await settle(harness);

    const alert = element.querySelector('[role="alert"]');
    expect(text(alert)).toContain("TheMealDB, where our recipes come from, isn't responding");

    alert!.querySelector('button')!.click();
    await settle(harness);
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    await settle(harness);
    expect(element.querySelectorAll('.tile').length).toBe(2);
  });

  it('"Surprise me" opens a random recipe', async () => {
    const { harness, http, element } = await openPage('/');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);

    const button = [...element.querySelectorAll('button')].find((b) => text(b).includes('Surprise me'))!;
    button.click();
    await settle(harness);
    expect(text(button)).toContain('Picking a recipe');
    expect(button.disabled).toBeTrue();

    http.expectOne(`${TEST_API}/recipes/random`).flush(TERIYAKI);
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/recipe/52772');
  });

  it('"Surprise me" reports a failure', async () => {
    const { harness, http, element } = await openPage('/');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);

    [...element.querySelectorAll('button')].find((b) => text(b).includes('Surprise me'))!.click();
    http.expectOne(`${TEST_API}/recipes/random`).error(new ProgressEvent('error'));
    await settle(harness);

    expect(text(element.querySelector('.surprise [role="alert"]'))).toContain("We can't reach the RecipeGen server");
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
