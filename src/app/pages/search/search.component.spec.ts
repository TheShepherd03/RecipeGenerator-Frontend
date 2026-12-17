import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { openPage, settle, SUMMARIES, TEST_API, text } from '../../../testing/test-helpers';

describe('SearchComponent', () => {
  const searchUrl = `${TEST_API}/recipes/search`;

  it('shows a hint and makes no request without a query', async () => {
    const { http, element } = await openPage('/search');
    expect(text(element)).toContain('Search by recipe name');
    expect(TestBed.inject(Title).getTitle()).toBe('Search recipes | RecipeGen');
    http.expectNone(() => true);
  });

  it('searches with the query from the URL and shows the results', async () => {
    const { harness, http, element } = await openPage('/search?q=chicken&by=ingredient');
    expect(text(element)).toContain('Searching');

    const req = http.expectOne((r) => r.url === searchUrl);
    expect(req.request.params.get('q')).toBe('chicken');
    expect(req.request.params.get('by')).toBe('ingredient');
    req.flush(SUMMARIES);
    await settle(harness);

    expect(text(element.querySelector('#results-title'))).toBe('3 recipes with main ingredient “chicken”');
    expect(text(element.querySelector('p[role="status"]'))).toBe('3 recipes found for chicken');
    expect(element.querySelectorAll('app-recipe-card').length).toBe(3);
    expect(element.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('chicken');
    expect(element.querySelector<HTMLInputElement>('input[value="ingredient"]')!.checked).toBeTrue();
    expect(TestBed.inject(Title).getTitle()).toBe('“chicken” – Search | RecipeGen');
  });

  it('shows an empty state', async () => {
    const { harness, http, element } = await openPage('/search?q=zzz');
    http.expectOne((r) => r.url === searchUrl).flush([]);
    await settle(harness);
    expect(text(element.querySelector('#results-title'))).toBe('No recipes found for “zzz”');
    expect(text(element.querySelector('.empty-state'))).toContain('search by main ingredient instead');
  });

  it('shows an error and retries', async () => {
    const { harness, http, element } = await openPage('/search?q=pie');
    http.expectOne((r) => r.url === searchUrl).flush(null, { status: 500, statusText: 'Error' });
    await settle(harness);
    expect(text(element.querySelector('[role="alert"]'))).toContain('Something went wrong');

    element.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await settle(harness);
    http.expectOne((r) => r.url === searchUrl).flush([SUMMARIES[0]]);
    await settle(harness);
    expect(text(element.querySelector('#results-title'))).toBe('1 recipe with name “pie”');
  });

  it('puts a submitted query in the URL', async () => {
    const { harness, element } = await openPage('/search');
    const input = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = '  lasagne ';
    input.dispatchEvent(new Event('input'));
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/search?q=lasagne&by=name');
  });

  it('asks for a term instead of searching for nothing', async () => {
    const { harness, element } = await openPage('/search');
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await settle(harness);

    const input = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(text(element.querySelector('.field-error'))).toBe('Type something to search for.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);
    expect(TestBed.inject(Router).url).toBe('/search');
  });

  it('re-runs the search when the mode changes', async () => {
    const { harness, http, element } = await openPage('/search?q=salmon&by=name');
    http.expectOne((r) => r.url === searchUrl).flush([]);
    await settle(harness);

    element.querySelector<HTMLInputElement>('input[value="ingredient"]')!.click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/search?q=salmon&by=ingredient');
    const req = http.expectOne((r) => r.url === searchUrl);
    expect(req.request.params.get('by')).toBe('ingredient');
  });
});
