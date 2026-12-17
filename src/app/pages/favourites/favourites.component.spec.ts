import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { FAVOURITES_STORAGE_KEY } from '../../services/favourites.service';
import { ToastService } from '../../services/toast.service';
import { clearFavourites, openPage, settle, SUMMARIES, text } from '../../../testing/test-helpers';

describe('FavouritesComponent', () => {
  beforeEach(() => clearFavourites());
  afterEach(() => clearFavourites());

  it('explains favourites and offers two ways in when there are none', async () => {
    const { element } = await openPage('/favourites');
    expect(TestBed.inject(Title).getTitle()).toBe('Favourites | RecipeGen');
    expect(text(element.querySelector('h1'))).toBe('No favourites yet');
    expect(text(element)).toContain('Favourites are saved in this browser');
    expect(element.querySelector('a[href="/search"]')?.textContent).toContain('Find a recipe');
    expect(text(element.querySelector('app-surprise-button button'))).toContain('Surprise me');
  });

  it('lists saved recipes with their meta line', async () => {
    localStorage.setItem(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify([{ ...SUMMARIES[1], category: 'Vegetarian', area: 'Italian' }, SUMMARIES[0]]),
    );
    const { element } = await openPage('/favourites');

    expect(text(element.querySelector('h1'))).toBe('Your favourites');
    expect(text(element)).toContain('2 recipes, saved in this browser.');
    const cards = element.querySelectorAll('app-recipe-card');
    expect(cards.length).toBe(2);
    expect(cards[0].querySelector('a')!.getAttribute('href')).toBe('/recipe/52771');
    expect(text(cards[0].querySelector('.card__meta'))).toBe('Vegetarian · Italian');
    expect(text(cards[1].querySelector('.card__meta'))).toBe('Saved from an ingredient search');
  });

  it('removes with the heart and puts the recipe back with Undo', async () => {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(SUMMARIES));
    const { harness, element } = await openPage('/favourites');

    const heart = element.querySelector<HTMLButtonElement>(
      'button[aria-label="Save Spicy Arrabiata Penne to favourites"]',
    )!;
    expect(heart.getAttribute('aria-pressed')).toBe('true');
    heart.click();
    await settle(harness);

    expect(element.querySelectorAll('app-recipe-card').length).toBe(2);
    const toasts = TestBed.inject(ToastService);
    expect(toasts.toast()?.message).toBe('Removed Spicy Arrabiata Penne from favourites.');

    toasts.act();
    await settle(harness);
    const names = [...element.querySelectorAll('.card__link')].map((a) => text(a));
    expect(names).toEqual(SUMMARIES.map((r) => r.name));
  });
});
