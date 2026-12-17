import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { CATEGORIES, openPage, settle, SUMMARIES, TEST_API, TERIYAKI, text } from '../../../testing/test-helpers';
import { pickOfTheDay } from '../../core/featured';
import { FEATURED_CATEGORIES, pickCategories } from '../../core/home-content';

describe('HomeComponent', () => {
  const featured = pickOfTheDay(pickCategories(CATEGORIES, FEATURED_CATEGORIES), new Date())!;
  const button = (root: HTMLElement, label: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => text(b).includes(label))!;

  it('shows the hero search, category circles, a featured mosaic and featured cards', async () => {
    const { harness, http, element } = await openPage('/');
    expect(TestBed.inject(Title).getTitle()).toBe('Discover recipes | RecipeGen');
    expect(text(element.querySelector('h1'))).toBe('What are we cooking tonight?');
    expect(element.querySelector('form[role="search"]')).not.toBeNull();
    expect([...element.querySelectorAll('.hero__chips .chip')].map((c) => c.getAttribute('href'))).toContain(
      '/search?q=chicken&by=ingredient',
    );

    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    await settle(harness);

    const circles = [...element.querySelectorAll<HTMLAnchorElement>('a.circle')];
    expect(circles.map((c) => text(c))).toEqual(['Chicken', 'Seafood']);
    expect(circles[1].getAttribute('href')).toBe('/browse/category/Seafood');

    const recipes = SUMMARIES.concat(
      Array.from({ length: 5 }, (_, i) => ({ id: `9${i}`, name: `Dish ${i}`, image: null, category: featured.name })),
    );
    http.expectOne(`${TEST_API}/categories/${featured.name}/recipes`).flush(recipes);
    await settle(harness);

    expect(element.querySelectorAll('.mosaic__tile').length).toBe(3);
    expect(text(element.querySelector('.mosaic__label'))).toContain(`Featured · ${featured.name}`);
    expect(element.querySelectorAll('section[aria-labelledby="featured-title"] app-recipe-card').length).toBe(4);
    expect(text(element.querySelector('a.more-link[href^="/browse/category"]'))).toBe(
      `More ${featured.name} recipes →`,
    );
    expect([...element.querySelectorAll('.band__chip')].map((c) => text(c))).toContain('Italian');
    http.verify();
  });

  it('shows skeletons while loading and an error with a retry when categories fail', async () => {
    const { harness, http, element } = await openPage('/');
    expect(element.querySelectorAll('app-recipe-skeletons').length).toBe(1);

    http.expectOne(`${TEST_API}/categories`).flush(null, { status: 502, statusText: 'Bad Gateway' });
    await settle(harness);

    const alert = element.querySelector('[role="alert"]')!;
    expect(text(alert)).toContain("We couldn't load the categories");
    expect(text(alert)).toContain("TheMealDB, where our recipes come from, isn't responding");

    button(alert as HTMLElement, 'Try again').click();
    await settle(harness);
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    await settle(harness);
    expect(element.querySelectorAll('a.circle').length).toBe(2);
  });

  it('"Surprise me" opens a random recipe', async () => {
    const { harness, http, element } = await openPage('/');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);

    const surprise = button(element, 'Surprise me');
    surprise.click();
    await settle(harness);
    expect(text(surprise)).toContain('Picking a recipe');
    expect(surprise.getAttribute('aria-disabled')).toBe('true');

    http.expectOne(`${TEST_API}/recipes/random`).flush(TERIYAKI);
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/recipe/52772');
  });

  it('"Surprise me" reports a failure', async () => {
    const { harness, http, element } = await openPage('/');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);

    button(element, 'Surprise me').click();
    http.expectOne(`${TEST_API}/recipes/random`).error(new ProgressEvent('error'));
    await settle(harness);

    expect(text(element.querySelector('app-surprise-button [role="alert"]'))).toContain(
      "We can't reach the RecipeGen server",
    );
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
