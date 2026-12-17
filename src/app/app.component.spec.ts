import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { clearFavourites, provideTestEnvironment, SUMMARIES, text } from '../testing/test-helpers';
import { AppComponent } from './app.component';
import { FavouritesService } from './services/favourites.service';

describe('AppComponent', () => {
  beforeEach(() => {
    clearFavourites();
    TestBed.configureTestingModule({ providers: provideTestEnvironment() });
  });
  afterEach(() => clearFavourites());

  it('has a skip link, main navigation and a favourites count', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(text(element.querySelector('.skip-link'))).toBe('Skip to main content');
    const nav = element.querySelector('nav[aria-label="Main"]')!;
    expect([...nav.querySelectorAll('a')].map((a) => text(a))).toEqual(['Home', 'Search', 'Browse', 'Favourites']);
    expect(element.querySelector('.badge')).toBeNull();

    TestBed.inject(FavouritesService).add(SUMMARIES[0]);
    await fixture.whenStable();
    expect(text(element.querySelector('.badge'))).toBe('1 saved');
  });

  it('marks the current page and shows a 404 page for unknown URLs', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/no/such/page');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(text(element.querySelector('main h1'))).toBe('Page not found');
    expect(TestBed.inject(Title).getTitle()).toBe('Page not found | RecipeGen');

    await TestBed.inject(Router).navigateByUrl('/favourites');
    await fixture.whenStable();
    expect(text(element.querySelector('[aria-current="page"]'))).toBe('Favourites');
    expect(document.activeElement).toBe(element.querySelector('main'));
  });

  it('redirects the old /home URL to the home page', async () => {
    TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/home');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
