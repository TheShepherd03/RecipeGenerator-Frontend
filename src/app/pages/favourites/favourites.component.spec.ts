import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { FAVOURITES_STORAGE_KEY } from '../../services/favourites.service';
import { clearFavourites, openPage, settle, SUMMARIES, text } from '../../../testing/test-helpers';

describe('FavouritesComponent', () => {
  beforeEach(() => clearFavourites());
  afterEach(() => clearFavourites());

  it('explains how to add favourites when there are none', async () => {
    const { element } = await openPage('/favourites');
    expect(TestBed.inject(Title).getTitle()).toBe('Favourites | RecipeGen');
    expect(text(element.querySelector('.empty-state'))).toContain("You haven't saved any recipes yet.");
  });

  it('lists saved recipes and removes them', async () => {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(SUMMARIES.slice(0, 2)));
    const { harness, element } = await openPage('/favourites');

    expect(text(element)).toContain('2 saved recipes');
    const cards = element.querySelectorAll('app-recipe-card');
    expect(cards.length).toBe(2);
    expect(cards[0].querySelector('a')!.getAttribute('href')).toBe('/recipe/52772');

    const remove = cards[0].querySelector('button')!;
    expect(text(remove)).toBe('Remove Teriyaki Chicken Casserole from favourites');
    remove.click();
    await settle(harness);

    expect(element.querySelectorAll('app-recipe-card').length).toBe(1);
    expect(JSON.parse(localStorage.getItem(FAVOURITES_STORAGE_KEY)!)).toEqual([SUMMARIES[1]]);
  });
});
