import { TestBed } from '@angular/core/testing';
import { clearFavourites, SUMMARIES } from '../../testing/test-helpers';
import { FAVOURITES_STORAGE_KEY, FavouritesService } from './favourites.service';

describe('FavouritesService', () => {
  const [teriyaki, arrabiata] = SUMMARIES;

  beforeEach(() => clearFavourites());
  afterEach(() => clearFavourites());

  const create = () => TestBed.inject(FavouritesService);
  const stored = () => JSON.parse(localStorage.getItem(FAVOURITES_STORAGE_KEY) ?? 'null');

  it('starts empty', () => {
    const favourites = create();
    expect(favourites.favourites()).toEqual([]);
    expect(favourites.count()).toBe(0);
  });

  it('adds newest first, persists and ignores duplicates', () => {
    const favourites = create();
    favourites.add(teriyaki);
    favourites.add(arrabiata);
    favourites.add(teriyaki);

    expect(favourites.favourites().map((r) => r.id)).toEqual(['52771', '52772']);
    expect(favourites.isFavourite('52772')).toBeTrue();
    expect(stored()).toEqual([arrabiata, teriyaki]);
  });

  it('stores only the summary fields', () => {
    const favourites = create();
    favourites.add({ ...teriyaki, extra: 'x' } as typeof teriyaki);
    expect(stored()).toEqual([teriyaki]);
  });

  it('toggles and removes', () => {
    const favourites = create();
    expect(favourites.toggle(teriyaki)).toBeTrue();
    expect(favourites.toggle(teriyaki)).toBeFalse();
    expect(favourites.count()).toBe(0);

    favourites.add(arrabiata);
    favourites.remove('52771');
    expect(stored()).toEqual([]);
  });

  it('loads what was saved before and skips malformed entries', () => {
    localStorage.setItem(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify([teriyaki, { id: 3 }, null, 'nope', { id: '9', name: 'No image', image: null }]),
    );
    expect(create().favourites().map((r) => r.id)).toEqual(['52772', '9']);
  });

  it('survives corrupt storage', () => {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, '{not json');
    expect(create().favourites()).toEqual([]);
  });

  it('picks up changes made in another tab', () => {
    const favourites = create();
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify([arrabiata]));
    window.dispatchEvent(new StorageEvent('storage', { key: FAVOURITES_STORAGE_KEY }));
    expect(favourites.favourites()).toEqual([arrabiata]);
  });
});
