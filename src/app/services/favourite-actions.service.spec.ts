import { TestBed } from '@angular/core/testing';
import { clearFavourites, SUMMARIES } from '../../testing/test-helpers';
import { AnnouncerService } from './announcer.service';
import { FavouriteActionsService } from './favourite-actions.service';
import { FavouritesService } from './favourites.service';
import { TOAST_DURATION_MS, ToastService } from './toast.service';

describe('FavouriteActionsService and ToastService', () => {
  const [teriyaki, arrabiata] = SUMMARIES;
  let actions: FavouriteActionsService;
  let favourites: FavouritesService;
  let toasts: ToastService;

  beforeEach(() => {
    clearFavourites();
    jasmine.clock().install();
    actions = TestBed.inject(FavouriteActionsService);
    favourites = TestBed.inject(FavouritesService);
    toasts = TestBed.inject(ToastService);
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    clearFavourites();
  });

  it('saves without a toast and announces it', async () => {
    actions.toggle(teriyaki);
    await Promise.resolve();
    expect(favourites.isFavourite('52772')).toBeTrue();
    expect(toasts.toast()).toBeNull();
    expect(TestBed.inject(AnnouncerService).message()).toBe('Saved Teriyaki Chicken Casserole to favourites.');
  });

  it('removes straight away and offers Undo, which restores the position', () => {
    favourites.add(arrabiata);
    favourites.add(teriyaki);

    actions.toggle(arrabiata);
    expect(favourites.isFavourite('52771')).toBeFalse();
    expect(toasts.toast()).toEqual(
      jasmine.objectContaining({ message: 'Removed Spicy Arrabiata Penne from favourites.', actionLabel: 'Undo' }),
    );

    toasts.act();
    expect(toasts.toast()).toBeNull();
    expect(favourites.favourites().map((r) => r.id)).toEqual(['52772', '52771']);
  });

  it('closes the toast after six seconds, but not while it is paused', () => {
    favourites.add(teriyaki);
    actions.toggle(teriyaki);

    jasmine.clock().tick(TOAST_DURATION_MS - 1);
    toasts.pause();
    jasmine.clock().tick(10_000);
    expect(toasts.toast()).not.toBeNull();

    toasts.resume();
    jasmine.clock().tick(TOAST_DURATION_MS);
    expect(toasts.toast()).toBeNull();
    expect(favourites.isFavourite('52772')).toBeFalse();
  });
});
