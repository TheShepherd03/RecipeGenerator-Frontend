import { openPage, settle, CATEGORIES, TEST_API, text } from '../../../testing/test-helpers';

describe('BrowseComponent', () => {
  it('lists categories and cuisines', async () => {
    const { harness, http, element } = await openPage('/browse');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    http.expectOne(`${TEST_API}/areas`).flush([{ name: 'Antiguan, Barbudan' }, { name: 'Italian' }]);
    await settle(harness);

    const categories = [...element.querySelectorAll('.category')];
    expect(categories.length).toBe(2);
    expect(text(categories[0])).toContain('Chicken is a type of domesticated fowl.');

    const chips = [...element.querySelectorAll<HTMLAnchorElement>('.chip')];
    expect(chips.map((chip) => text(chip))).toEqual(['Antiguan, Barbudan', 'Italian']);
    expect(chips[0].getAttribute('href')).toBe('/browse/area/Antiguan,%20Barbudan');
  });

  it('retries each list on its own', async () => {
    const { harness, http, element } = await openPage('/browse');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    http.expectOne(`${TEST_API}/areas`).error(new ProgressEvent('error'));
    await settle(harness);

    const alert = element.querySelector('[role="alert"]')!;
    expect(text(alert)).toContain("We can't reach the RecipeGen server");
    alert.querySelector('button')!.click();
    await settle(harness);
    http.expectOne(`${TEST_API}/areas`).flush([{ name: 'Thai' }]);
    http.expectNone(`${TEST_API}/categories`);
    await settle(harness);
    expect(text(element.querySelector('.chip'))).toBe('Thai');
  });
});
