import { openPage, settle, CATEGORIES, TEST_API, text } from '../../../testing/test-helpers';

describe('BrowseComponent', () => {
  it('lists categories and cuisines, without TheMealDB\'s "Unknown" area', async () => {
    const { harness, http, element } = await openPage('/browse');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    http
      .expectOne(`${TEST_API}/areas`)
      .flush([{ name: 'Antiguan, Barbudan' }, { name: 'Italian' }, { name: 'Unknown' }]);
    await settle(harness);

    const tiles = [...element.querySelectorAll<HTMLAnchorElement>('a.tile')];
    expect(tiles.map((t) => text(t))).toEqual(['Chicken', 'Seafood']);
    expect(tiles[0].getAttribute('href')).toBe('/browse/category/Chicken');

    const areas = [...element.querySelectorAll<HTMLAnchorElement>('a.area')];
    expect(areas.map((a) => text(a))).toEqual(['Antiguan, Barbudan', 'Italian']);
    expect(areas[0].getAttribute('href')).toBe('/browse/area/Antiguan,%20Barbudan');

    const jump = [...element.querySelectorAll('nav[aria-label="Jump to"] a')].map((a) => text(a));
    expect(jump).toEqual(['Categories 2', 'Cuisines 2']);
  });

  it('retries each list on its own', async () => {
    const { harness, http, element } = await openPage('/browse');
    http.expectOne(`${TEST_API}/categories`).flush(CATEGORIES);
    http.expectOne(`${TEST_API}/areas`).error(new ProgressEvent('error'));
    await settle(harness);

    const alert = element.querySelector('[role="alert"]')!;
    expect(text(alert)).toContain("We couldn't load the cuisines");
    alert.querySelector('button')!.click();
    await settle(harness);
    http.expectOne(`${TEST_API}/areas`).flush([{ name: 'Thai' }]);
    http.expectNone(`${TEST_API}/categories`);
    await settle(harness);
    expect(text(element.querySelector('a.area'))).toBe('Thai');
  });
});
