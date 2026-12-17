import { TestBed } from '@angular/core/testing';
import { clearFavourites, SUMMARIES } from '../../testing/test-helpers';
import { FAVOURITES_STORAGE_KEY, FavouritesService } from './favourites.service';

describe('FavouritesService', () => {
  const [teriyaki, arrabiata, salmon] = SUMMARIES;
  const saved = (recipe: (typeof SUMMARIES)[number]) => ({ category: null, area: null, ...recipe });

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
    expect(stored()).toEqual([saved(arrabiata), saved(teriyaki)]);
  });

  it('keeps category and cuisine, and only the summary fields', () => {
    const favourites = create();
    favourites.add({ ...teriyaki, category: 'Chicken', area: 'Japanese', extra: 'x' } as typeof teriyaki);
    expect(stored()).toEqual([{ ...teriyaki, category: 'Chicken', area: 'Japanese' }]);
  });

  it('removes a favourite and can put it back in the same place', () => {
    const favourites = create();
    favourites.add(salmon);
    favourites.add(arrabiata);
    favourites.add(teriyaki);

    const removed = favourites.remove('52771');
    expect(removed).toEqual({ recipe: saved(arrabiata), index: 1 });
    expect(favourites.favourites().map((r) => r.id)).toEqual(['52772', '52773']);
    expect(favourites.remove('nope')).toBeNull();

    favourites.restore(removed!);
    expect(favourites.favourites().map((r) => r.id)).toEqual(['52772', '52771', '52773']);
    expect(stored().map((r: { id: string }) => r.id)).toEqual(['52772', '52771', '52773']);

    favourites.restore(removed!);
    expect(favourites.count()).toBe(3);
  });

  it('loads what was saved before and skips malformed entries', () => {
    localStorage.setItem(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify([
        teriyaki,
        { id: 3 },
        null,
        'nope',
        { id: '9', name: 'No image', image: null, category: 4 },
        { id: '10', name: 'Old entry', image: null },
      ]),
    );
    expect(create().favourites()).toEqual([saved(teriyaki), saved({ id: '10', name: 'Old entry', image: null })]);
  });

  it('survives corrupt storage', () => {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, '{not json');
    expect(create().favourites()).toEqual([]);
  });

  it('picks up changes made in another tab', () => {
    const favourites = create();
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify([arrabiata]));
    window.dispatchEvent(new StorageEvent('storage', { key: FAVOURITES_STORAGE_KEY }));
    expect(favourites.favourites()).toEqual([saved(arrabiata)]);
  });
});
