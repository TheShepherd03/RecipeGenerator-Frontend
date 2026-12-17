import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { openPage, settle, SUMMARIES, TEST_API, text } from '../../../testing/test-helpers';

describe('SearchComponent', () => {
  const searchUrl = `${TEST_API}/recipes/search`;
  const searchbox = (root: HTMLElement) => root.querySelector<HTMLInputElement>('input[type="search"]')!;
  const modeButton = (root: HTMLElement, label: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('[aria-label="Search by"] button')].find((b) => text(b) === label)!;

  it('shows popular ingredients and makes no request without a query', async () => {
    const { http, element } = await openPage('/search');
    expect(text(element.querySelector('h1'))).toBe('Search recipes');
    expect(element.querySelectorAll('.chip').length).toBeGreaterThan(0);
    expect(TestBed.inject(Title).getTitle()).toBe('Search recipes | RecipeGen');
    http.expectNone(() => true);
  });

  it('searches by ingredient from the URL, with skeletons while loading', async () => {
    const { harness, http, element } = await openPage('/search?q=chicken&by=ingredient');
    expect(text(element)).toContain('Finding recipes with “chicken”');
    expect(element.querySelector('app-recipe-skeletons')).not.toBeNull();

    const req = http.expectOne((r) => r.url === searchUrl);
    expect(req.request.params.get('q')).toBe('chicken');
    expect(req.request.params.get('by')).toBe('ingredient');
    req.flush(SUMMARIES);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Recipes with chicken');
    expect(text(element.querySelector('.search-head__count'))).toBe('3 recipes use chicken as a main ingredient.');
    expect(text(element.querySelector('.callout'))).toContain('Open a recipe to see its cuisine');
    expect(element.querySelectorAll('app-recipe-card').length).toBe(3);
    expect(text(element.querySelector('p[role="status"]'))).toBe('3 recipes found for chicken');
    expect(searchbox(element).value).toBe('chicken');
    expect(modeButton(element, 'Main ingredient').getAttribute('aria-pressed')).toBe('true');
    expect(modeButton(element, 'Dish name').getAttribute('aria-pressed')).toBe('false');
    expect(text(element.querySelector('label[for="' + searchbox(element).id + '"]'))).toBe(
      'Search recipes by main ingredient',
    );
    expect(TestBed.inject(Title).getTitle()).toBe('“chicken” – Search | RecipeGen');

    const switchLink = element.querySelector<HTMLAnchorElement>('.switch-mode a')!;
    expect(text(element.querySelector('.switch-mode p'))).toBe('Looking for a dish called “chicken” instead?');
    expect(switchLink.getAttribute('href')).toBe('/search?q=chicken&by=name');
  });

  it('shows name results with their meta line and an ingredient suggestion', async () => {
    const { harness, http, element } = await openPage('/search?q=curry');
    http
      .expectOne((r) => r.url === searchUrl)
      .flush([{ ...SUMMARIES[0], category: 'Chicken', area: 'Japanese' }]);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('Recipes called “curry”');
    expect(text(element.querySelector('.search-head__count'))).toBe('1 recipe found');
    expect(element.querySelector('.callout')).toBeNull();
    expect(text(element.querySelector('.card__meta'))).toBe('Chicken · Japanese');
    expect(element.querySelector('.switch-mode a')!.getAttribute('href')).toBe('/search?q=curry&by=ingredient');
  });

  it('shows a no-results state with a switch-mode button', async () => {
    const { harness, http, element } = await openPage('/search?q=quinoa&by=ingredient');
    http.expectOne((r) => r.url === searchUrl).flush([]);
    await settle(harness);

    expect(text(element.querySelector('h1'))).toBe('No ingredient matches “quinoa”');
    expect(text(element)).toContain('try the singular');
    const primary = element.querySelector<HTMLAnchorElement>('.no-results .btn--primary')!;
    expect(text(primary)).toBe('Search dish names instead');
    expect(primary.getAttribute('href')).toBe('/search?q=quinoa&by=name');
    // The search bar stays visible in every state.
    expect(searchbox(element).value).toBe('quinoa');
  });

  it('shows an error that keeps the query, and retries', async () => {
    const { harness, http, element } = await openPage('/search?q=pie');
    http.expectOne((r) => r.url === searchUrl).flush(null, { status: 500, statusText: 'Error' });
    await settle(harness);

    const alert = element.querySelector<HTMLElement>('[role="alert"]')!;
    expect(text(alert)).toContain("We couldn't load recipes");
    expect(text(alert)).toContain('Your saved favourites still open');
    expect(alert.querySelector('a[href="/favourites"]')).not.toBeNull();
    expect(searchbox(element).value).toBe('pie');

    alert.querySelector<HTMLButtonElement>('button')!.click();
    await settle(harness);
    http.expectOne((r) => r.url === searchUrl).flush([SUMMARIES[0]]);
    await settle(harness);
    expect(text(element.querySelector('.search-head__count'))).toBe('1 recipe found');
  });

  it('puts a submitted query in the URL', async () => {
    const { harness, element } = await openPage('/search');
    const input = searchbox(element);
    input.value = '  lasagne ';
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/search?q=lasagne&by=name');
  });

  it('asks for at least two letters instead of searching', async () => {
    const { harness, element } = await openPage('/search');
    const input = searchbox(element);
    input.value = 'a';
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await settle(harness);

    expect(text(element.querySelector('.field-hint'))).toBe('Type at least 2 letters to search.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);
    expect(TestBed.inject(Router).url).toBe('/search');
  });

  it('changes the label and placeholder with the mode, and clears the box', async () => {
    const { harness, element } = await openPage('/search');
    const input = searchbox(element);
    expect(input.placeholder).toContain('lasagne');

    modeButton(element, 'Main ingredient').click();
    await settle(harness);
    expect(input.placeholder).toContain('chicken');
    expect(text(element.querySelector(`label[for="${input.id}"]`))).toBe('Search recipes by main ingredient');

    input.value = 'eggs';
    input.dispatchEvent(new Event('input'));
    await settle(harness);
    element.querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!.click();
    await settle(harness);
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
  });

  it('re-runs the search when the mode changes', async () => {
    const { harness, http, element } = await openPage('/search?q=salmon&by=name');
    http.expectOne((r) => r.url === searchUrl).flush([]);
    await settle(harness);

    modeButton(element, 'Main ingredient').click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/search?q=salmon&by=ingredient');
    const req = http.expectOne((r) => r.url === searchUrl);
    expect(req.request.params.get('by')).toBe('ingredient');
  });
});
